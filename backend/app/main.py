# app/main.py

from fastapi import FastAPI

from app.database import Base
from app.database import engine

from app.models.resume import Resume

from app.routes.resume import router as resume_router
from app.models.job import Job
from app.routes.jobs import router as jobs_router
from app.routes.skills import router as skills_router
# from app.routes.interview import router as interview_router

from app.models.applied_job import AppliedJob

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.include_router(jobs_router, prefix="/jobs", tags=["Jobs"])
app.include_router(skills_router, prefix="/skills", tags=["Skills"])
# app.include_router(interview_router)

app.include_router(
    resume_router,
    prefix="/resume",
    tags=["Resume"]
)


@app.get("/")
def home():
    return {
        "message": "Buddy Jobs Running"
    }