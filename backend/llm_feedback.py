"""
Qualitative reasoning layer (Step 5), extended with cover letter and
interview-prep generation.

This version calls a LOCAL Ollama model instead of a paid hosted API
(Anthropic/OpenAI). No API key needed — Ollama must be running locally
(it starts automatically in the background on Windows after installation).

Architecturally this plays the same role for all three functions below:
they only narrate already-computed data (score_data, CV text, job text)
into natural language. They never perform the actual matching logic
themselves — that still happens in scoring.py / extraction.py.
"""

import re
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3.2"


def _call_ollama(prompt: str, feature_name: str) -> str:
    """
    Shared Ollama call used by all three generation functions below.
    If Ollama isn't running or the request fails for any reason, this
    returns a safe fallback string instead of raising — keeps the rest of
    the pipeline usable even if the LLM layer is temporarily down.
    """
    try:
        response = requests.post(
            OLLAMA_URL,
            json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
            timeout=45,
        )
        response.raise_for_status()
        return response.json()["response"].strip()

    except requests.exceptions.ConnectionError:
        return (
            f"[{feature_name} unavailable] Could not reach the local Ollama server. "
            "Make sure Ollama is running (check the system tray icon) and that "
            f"the '{OLLAMA_MODEL}' model has been pulled with: ollama pull {OLLAMA_MODEL}"
        )
    except requests.exceptions.Timeout:
        return f"[{feature_name} unavailable] The local model took too long to respond. Try again."
    except Exception as e:
        return f"[{feature_name} unavailable] Unexpected error: {e}"


def generate_feedback(score_data: dict, job_title: str = "this role") -> str:
    """
    Turns structured score data into a short, human-readable assessment
    with "Strong points" and "Gaps to address".
    """
    matched = ", ".join(score_data.get("matched_skills", [])) or "none"
    missing = ", ".join(score_data.get("missing_skills", [])) or "none"

    prompt = f"""You are a career advisor. A candidate is being evaluated for the role: {job_title}.

Compatibility score: {score_data.get('final_score_percent')}%
Matched skills: {matched}
Missing skills: {missing}
Experience score: {score_data.get('experience_score')}%

Write a short, specific assessment with two sections:
1. "Strong points" — why the matched skills make this candidate suitable
2. "Gaps to address" — concrete missing skills/experience and how to close them

Be concise and specific. No generic advice."""

    return _call_ollama(prompt, feature_name="Feedback")


def generate_cover_letter(cv_text: str, job_text: str, score_data: dict) -> str:
    """
    Drafts a personalized cover letter using the candidate's actual CV
    content and the job offer, referencing the skills that matched.
    """
    matched = ", ".join(score_data.get("matched_skills", [])) or "their general background"

    prompt = f"""You are a professional career writer. Write a concise, personalized cover letter (250-350 words) for the candidate below, applying to the job described.

CANDIDATE'S CV:
{cv_text[:3000]}

JOB OFFER:
{job_text[:2000]}

The candidate's strongest matching skills for this role: {matched}

Instructions:
- Write in first person, as if the candidate is writing it themselves.
- Reference specific, real details from their CV (not generic placeholders).
- Address why they're a fit for THIS specific role, using details from the job offer.
- Professional but not stiff. No fake enthusiasm.
- Do not include a header/address block — just the letter body, starting with "Dear Hiring Manager," and ending with a sign-off.
- Output only the letter text, nothing else (no preamble, no explanation)."""

    return _call_ollama(prompt, feature_name="Cover letter")


def generate_interview_questions(cv_text: str, job_text: str, score_data: dict) -> list[str]:
    """
    Generates a mix of technical, behavioral, and gap-probing interview
    questions tailored to this specific CV + job offer pairing.
    """
    missing = ", ".join(score_data.get("missing_skills", [])) or "none identified"

    prompt = f"""You are an experienced technical interviewer preparing questions for a candidate applying to this job.

CANDIDATE'S CV:
{cv_text[:3000]}

JOB OFFER:
{job_text[:2000]}

Skills the job requires that are missing from the candidate's CV: {missing}

Generate exactly 8 interview questions for this specific candidate and role:
- 4 technical questions based on skills mentioned in the job offer
- 2 behavioral questions relevant to this type of role
- 2 questions that specifically probe the missing skills listed above

Output ONLY a numbered list of the 8 questions, one per line, nothing else (no headers, no explanations, no extra commentary)."""

    raw = _call_ollama(prompt, feature_name="Interview questions")

    if raw.startswith("["):
        # This is a fallback error message, not real generated content.
        return [raw]

    questions = []
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        cleaned = re.sub(r"^\s*\d+[\.\)]\s*|^-\s*", "", line).strip()
        if cleaned:
            questions.append(cleaned)

    return questions[:8] if questions else [raw]
