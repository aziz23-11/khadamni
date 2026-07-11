import os
from datetime import datetime

from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

# --------------------------------------------------------------------------
# Connection
# --------------------------------------------------------------------------
# Expected format for MySQL:
#   mysql+pymysql://<user>:<password>@<host>:3306/<database>
# Configure this in .env as DATABASE_URL.
DATABASE_URL = os.getenv(
    "DATABASE_URL", "mysql+pymysql://root:password@localhost:3306/khadamni"
)

# pool_pre_ping avoids "MySQL server has gone away" errors on idle connections.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# --------------------------------------------------------------------------
# Models
# --------------------------------------------------------------------------
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_verified = Column(Boolean, default=False, nullable=False)

    # Profile picture: filename on disk under uploads/avatars/
    avatar_filename = Column(String(255), nullable=True)

    # Saved CV: filename on disk under uploads/cvs/, plus the original
    # name the user uploaded it as (for display / download).
    cv_stored_filename = Column(String(255), nullable=True)
    cv_original_filename = Column(String(255), nullable=True)


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    job_title = Column(String(255))
    final_score = Column(Float)
    matched_skills = Column(JSON)
    missing_skills = Column(JSON)
    feedback = Column(String(4000))
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db():
    """Create all tables that don't exist yet. Called once on app startup."""
    Base.metadata.create_all(bind=engine)


def get_db():
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
