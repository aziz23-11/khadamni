import os
import tempfile
import uuid
from datetime import datetime

from dotenv import load_dotenv

load_dotenv()

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile, Form, status
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from parsing import parse_cv
from extraction import build_profile
from scoring import compute_final_score
from llm_feedback import generate_feedback, generate_cover_letter, generate_interview_questions
from job_fetcher import fetch_job_description
from job_suggestions import fetch_himalayas_jobs

from database import Analysis, User, get_db, init_db
from auth import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    ResetPasswordRequest,
    SignupRequest,
    TokenResponse,
    UserOut,
    VerifyEmailRequest,
    create_access_token,
    create_purpose_token,
    decode_purpose_token,
    get_current_user,
    get_current_user_optional,
    hash_password,
    verify_password,
)
from email_utils import send_password_reset_email, send_verification_email

app = FastAPI()

# --------------------------------------------------------------------------
# Rate limiting — protects auth endpoints from brute-force / spam abuse.
# Limits are per client IP. A 429 "Too Many Requests" is returned once
# exceeded, with a Retry-After header.
# --------------------------------------------------------------------------
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------------------------------
# File storage (avatars + saved CVs)
# --------------------------------------------------------------------------
UPLOAD_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
AVATAR_DIR = os.path.join(UPLOAD_ROOT, "avatars")
CV_DIR = os.path.join(UPLOAD_ROOT, "cvs")
os.makedirs(AVATAR_DIR, exist_ok=True)
os.makedirs(CV_DIR, exist_ok=True)

ALLOWED_AVATAR_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CV_EXTENSIONS = {".pdf", ".docx"}
MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024   # 5 MB
MAX_CV_SIZE_BYTES = 10 * 1024 * 1024      # 10 MB

# Avatars are served directly as static files (like a profile picture on any
# site). Saved CVs are NOT mounted here — they're private and only reachable
# through the authenticated /users/me/cv/download route below.
app.mount("/uploads/avatars", StaticFiles(directory=AVATAR_DIR), name="avatars")


def build_user_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        name=user.name,
        email=user.email,
        avatar_url=f"/uploads/avatars/{user.avatar_filename}" if user.avatar_filename else None,
        cv_filename=user.cv_original_filename,
        is_verified=user.is_verified,
    )


@app.on_event("startup")
def on_startup():
    # Creates the `users` / `analyses` tables in MySQL if they don't exist yet.
    init_db()


# --------------------------------------------------------------------------
# Auth routes
# --------------------------------------------------------------------------
@app.post("/auth/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("3/minute")
def signup(request: Request, payload: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")
    db.refresh(user)

    token = create_access_token(user.id)

    verify_token = create_purpose_token(user.id, "verify_email", expires_minutes=60 * 24)
    send_verification_email(user.email, user.name, verify_token)

    return TokenResponse(access_token=token, user=build_user_out(user))


@app.post("/auth/login", response_model=TokenResponse)
@limiter.limit("5/minute")
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=build_user_out(user))


@app.get("/auth/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return build_user_out(current_user)


@app.post("/auth/forgot-password", response_model=MessageResponse)
@limiter.limit("3/minute")
def forgot_password(request: Request, payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    # Always return the same message whether or not the account exists —
    # otherwise this endpoint could be used to check which emails are registered.
    if user:
        reset_token = create_purpose_token(user.id, "reset_password", expires_minutes=30)
        send_password_reset_email(user.email, user.name, reset_token)
    return MessageResponse(
        message="If an account exists for that email, a password reset link has been sent."
    )


@app.post("/auth/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    user_id = decode_purpose_token(payload.token, expected_purpose="reset_password")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account no longer exists.")

    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Your password has been reset. You can now log in.")


@app.post("/auth/verify-email", response_model=MessageResponse)
def verify_email(payload: VerifyEmailRequest, db: Session = Depends(get_db)):
    user_id = decode_purpose_token(payload.token, expected_purpose="verify_email")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account no longer exists.")

    user.is_verified = True
    db.commit()
    return MessageResponse(message="Your email has been verified. Thanks!")


@app.post("/auth/resend-verification", response_model=MessageResponse)
@limiter.limit("3/minute")
def resend_verification(
    request: Request, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    if current_user.is_verified:
        return MessageResponse(message="Your email is already verified.")
    verify_token = create_purpose_token(current_user.id, "verify_email", expires_minutes=60 * 24)
    send_verification_email(current_user.email, current_user.name, verify_token)
    return MessageResponse(message="Verification email sent. Please check your inbox.")


# --------------------------------------------------------------------------
# Profile: avatar + saved CV management
# --------------------------------------------------------------------------
def _sniff_file_kind(contents: bytes) -> str | None:
    """
    Identifies a file by its actual content (magic bytes), not its filename.
    A file extension can be renamed trivially (e.g. malware.exe -> photo.png)
    but the real file signature at the start of the bytes can't be faked
    without also being that file type. Returns None if unrecognized.
    """
    if contents.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if contents.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if contents[:4] == b"RIFF" and contents[8:12] == b"WEBP":
        return "webp"
    if contents.startswith(b"%PDF"):
        return "pdf"
    if contents.startswith(b"PK\x03\x04"):
        # .docx (and .zip generally) — good enough here since
        # ALLOWED_CV_EXTENSIONS only permits .pdf/.docx, not raw .zip.
        return "docx"
    return None


def _save_upload(file: UploadFile, contents: bytes, directory: str, prefix: str) -> str:
    ext = os.path.splitext(file.filename or "")[1].lower()
    stored_name = f"{prefix}_{uuid.uuid4().hex}{ext}"
    with open(os.path.join(directory, stored_name), "wb") as f:
        f.write(contents)
    return stored_name


def _delete_if_exists(directory: str, filename: str | None):
    if not filename:
        return
    path = os.path.join(directory, filename)
    if os.path.exists(path):
        os.remove(path)


@app.post("/users/me/avatar", response_model=UserOut)
async def upload_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_AVATAR_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a JPG, PNG, or WEBP image.",
        )
    contents = await file.read()
    if len(contents) > MAX_AVATAR_SIZE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image must be under 5 MB.")

    # Verify the actual file content matches an image, not just the filename
    # extension — a renamed file (e.g. malware.exe -> photo.png) would pass
    # the extension check above but fail here.
    if _sniff_file_kind(contents) not in {"png", "jpeg", "webp"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="That file doesn't look like a valid JPG, PNG, or WEBP image.",
        )

    stored_name = _save_upload(file, contents, AVATAR_DIR, f"user{current_user.id}")

    # Swap in the new file, then remove the old one.
    old_filename = current_user.avatar_filename
    current_user.avatar_filename = stored_name
    db.commit()
    db.refresh(current_user)
    _delete_if_exists(AVATAR_DIR, old_filename)

    return build_user_out(current_user)


@app.post("/users/me/cv", response_model=UserOut)
async def upload_saved_cv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_CV_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a PDF or DOCX file.",
        )
    contents = await file.read()
    if len(contents) > MAX_CV_SIZE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="CV must be under 10 MB.")

    if _sniff_file_kind(contents) not in {"pdf", "docx"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="That file doesn't look like a valid PDF or DOCX document.",
        )

    stored_name = _save_upload(file, contents, CV_DIR, f"user{current_user.id}")

    old_filename = current_user.cv_stored_filename
    current_user.cv_stored_filename = stored_name
    current_user.cv_original_filename = file.filename
    db.commit()
    db.refresh(current_user)
    _delete_if_exists(CV_DIR, old_filename)

    return build_user_out(current_user)


@app.delete("/users/me/cv", response_model=UserOut)
def delete_saved_cv(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    _delete_if_exists(CV_DIR, current_user.cv_stored_filename)
    current_user.cv_stored_filename = None
    current_user.cv_original_filename = None
    db.commit()
    db.refresh(current_user)
    return build_user_out(current_user)


@app.get("/users/me/cv/download")
def download_saved_cv(current_user: User = Depends(get_current_user)):
    if not current_user.cv_stored_filename:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No saved CV on file.")
    path = os.path.join(CV_DIR, current_user.cv_stored_filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No saved CV on file.")
    return FileResponse(path, filename=current_user.cv_original_filename or "cv.pdf")


# --------------------------------------------------------------------------
# LinkedIn job URL fetch (best-effort — see job_fetcher.py for caveats)
# --------------------------------------------------------------------------
class JobUrlRequest(BaseModel):
    url: HttpUrl


class JobUrlResponse(BaseModel):
    job_text: str


@app.post("/fetch-job", response_model=JobUrlResponse)
def fetch_job(payload: JobUrlRequest):
    url = str(payload.url)
    print(f"[fetch-job] Trying: {url}")
    job_text = fetch_job_description(url)
    if not job_text:
        print("[fetch-job] FAILED — LinkedIn blocked the request or no selector matched.")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Couldn't fetch that job page. LinkedIn may be blocking automated "
            "requests, or its page layout doesn't match what we're expecting. "
            "Please paste the job description manually instead.",
        )
    print(f"[fetch-job] SUCCESS — got {len(job_text)} characters.")
    return JobUrlResponse(job_text=job_text)


# --------------------------------------------------------------------------
# CV analysis route
# --------------------------------------------------------------------------
class AnalysisResult(BaseModel):
    final_score_percent: float
    skill_score: float
    experience_score: float
    education_score: float
    matched_skills: list[str]
    missing_skills: list[str]
    feedback: str


class AnalysisHistoryItem(BaseModel):
    id: int
    job_title: str | None
    final_score: float | None
    matched_skills: list[str] | None
    missing_skills: list[str] | None
    feedback: str | None
    created_at: datetime

    class Config:
        from_attributes = True


def guess_job_title(job_text: str) -> str | None:
    """Best-effort job title: first non-empty line of the pasted job text."""
    for line in job_text.splitlines():
        line = line.strip()
        if line:
            return line[:255]
    return None


async def resolve_cv_path(cv_file: UploadFile | None, current_user: User | None) -> str:
    """
    Shared by /analyze, /generate/cover-letter and /generate/interview-questions:
    resolves which CV file to actually read — an uploaded file for this
    request, or the user's saved CV as a fallback. Raises a 400 with an
    accurate message if neither is available.
    """
    if cv_file is not None and cv_file.filename:
        cv_path = os.path.join(tempfile.gettempdir(), cv_file.filename)
        with open(cv_path, "wb") as f:
            f.write(await cv_file.read())
        return cv_path
    elif current_user is not None and current_user.cv_stored_filename:
        cv_path = os.path.join(CV_DIR, current_user.cv_stored_filename)
        if not os.path.exists(cv_path):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Your saved CV couldn't be found. Please upload it again.",
            )
        return cv_path
    else:
        detail = (
            "Please upload a CV, or save one to your profile first."
            if current_user is not None
            else "Please upload a CV to analyze."
        )
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


@app.post("/analyze", response_model=AnalysisResult)
async def analyze(
    job_text: str = Form(...),
    cv_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    cv_path = await resolve_cv_path(cv_file, current_user)

    cv_text = parse_cv(cv_path)
    cv_profile = build_profile(cv_text)
    job_profile = build_profile(job_text)
    score_data = compute_final_score(cv_profile, job_profile)
    feedback = generate_feedback(score_data, job_title="the role")

    # Only logged-in users get their analysis saved to history.
    if current_user is not None:
        analysis = Analysis(
            user_id=current_user.id,
            job_title=guess_job_title(job_text),
            final_score=score_data["final_score_percent"],
            matched_skills=score_data["matched_skills"],
            missing_skills=score_data["missing_skills"],
            feedback=feedback,
        )
        db.add(analysis)
        db.commit()

    return AnalysisResult(
        final_score_percent=score_data["final_score_percent"],
        skill_score=score_data["skill_score"],
        experience_score=score_data["experience_score"],
        education_score=score_data["education_score"],
        matched_skills=score_data["matched_skills"],
        missing_skills=score_data["missing_skills"],
        feedback=feedback,
    )


@app.get("/analyses/me", response_model=list[AnalysisHistoryItem])
def my_analyses(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return (
        db.query(Analysis)
        .filter(Analysis.user_id == current_user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )


# --------------------------------------------------------------------------
# Suggested jobs: score live postings from Arbeitnow against the saved CV
# --------------------------------------------------------------------------
class SuggestedJob(BaseModel):
    title: str
    company_name: str | None
    location: str | None
    remote: bool
    url: str
    tags: list[str]
    final_score_percent: float
    matched_skills: list[str]
    missing_skills: list[str]


@app.get("/suggestions/me", response_model=list[SuggestedJob])
def my_suggestions(current_user: User = Depends(get_current_user)):
    if not current_user.cv_stored_filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Save a CV to your profile first to get job suggestions.",
        )
    cv_path = os.path.join(CV_DIR, current_user.cv_stored_filename)
    if not os.path.exists(cv_path):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your saved CV couldn't be found. Please upload it again.",
        )

    cv_text = parse_cv(cv_path)
    cv_profile = build_profile(cv_text)

    jobs = fetch_himalayas_jobs()
    if not jobs:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Couldn't fetch job listings right now. Please try again later.",
        )

    scored = []
    for job in jobs:
        job_profile = build_profile(job["description_text"])
        score_data = compute_final_score(cv_profile, job_profile)
        scored.append(
            SuggestedJob(
                title=job["title"],
                company_name=job["company_name"],
                location=job["location"],
                remote=job["remote"],
                url=job["url"],
                tags=job["tags"],
                final_score_percent=score_data["final_score_percent"],
                matched_skills=score_data["matched_skills"],
                missing_skills=score_data["missing_skills"],
            )
        )

    scored.sort(key=lambda j: j.final_score_percent, reverse=True)
    return scored[:10]
