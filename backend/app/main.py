import time
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

import app.models.application
import app.models.job
import app.models.resume
from app.api import (
    ats_router,
    dashboard_router,
    interview_router,
    job_match_router,
    jobs_router,
    resume_router,
    skills_router,
    tracker_router,
)
from app.core.config import settings
from app.db.database import Base, engine

APP_VERSION = "1.0.0"
_start_time = time.monotonic()

app = FastAPI(
    title="Project Buddy Backend",
    description="AI-powered career assistant backend for resume analysis, "
    "ATS scoring, job matching, tracking, and interview preparation.",
    version=APP_VERSION,
)

Base.metadata.create_all(bind=engine)


def _run_schema_migrations() -> None:
    migration_statements = [
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS provider VARCHAR(100)",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS match_score FLOAT",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS recommendation_reason TEXT",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS discovery_run_id UUID",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS posted_at TIMESTAMP WITH TIME ZONE",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS url VARCHAR(1000)",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source VARCHAR(100)",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS location VARCHAR(255)",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS description TEXT",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_live BOOLEAN DEFAULT FALSE",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS experience_min INTEGER DEFAULT 0",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS experience_max INTEGER DEFAULT 2",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary_min INTEGER DEFAULT 0",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary_max INTEGER DEFAULT 0",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS employment_type VARCHAR(100) DEFAULT 'Full-time'",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()",
        "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS duration_ms INTEGER",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS average_match_score FLOAT",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS total_jobs_fetched INTEGER",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS total_unique_jobs INTEGER",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS total_eligible_jobs INTEGER",
        "ALTER TABLE discovery_runs ADD COLUMN IF NOT EXISTS providers_used JSON",
    ]
    for stmt in migration_statements:
        try:
            with engine.connect() as conn:
                conn.execute(text(stmt))
                conn.commit()
        except Exception:
            pass


_run_schema_migrations()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router)
app.include_router(ats_router)
app.include_router(jobs_router)
app.include_router(job_match_router)
app.include_router(tracker_router)
app.include_router(dashboard_router)
app.include_router(interview_router)
app.include_router(skills_router)


@app.get("/")
def root() -> dict:
    return {"message": "Project Buddy Backend Running"}


@app.get("/health")
def health() -> dict:
    database_status = "connected"
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception:
        database_status = "disconnected"

    uptime_seconds = time.monotonic() - _start_time

    return {
        "status": "ok" if database_status == "connected" else "degraded",
        "database": database_status,
        "version": APP_VERSION,
        "uptime": uptime_seconds,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }