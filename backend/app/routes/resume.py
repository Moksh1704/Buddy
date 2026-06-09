from fastapi import APIRouter
from fastapi import UploadFile
from fastapi import File

from sqlalchemy.orm import Session
from fastapi import Depends

from app.database import get_db
from app.models.resume import Resume

from app.services.parser import extract_text_from_pdf
from app.services.skill_extractor import extract_skills

import os

router = APIRouter()

UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    extracted_text = extract_text_from_pdf(file_path)

    skills = extract_skills(extracted_text)

    resume = Resume(
    filename=file.filename,
    skills=",".join(skills),
    education="",
    experience=""
)

    db.add(resume)
    db.commit()
    db.refresh(resume)

    print(skills)

    return {
    "message": "Resume uploaded successfully",
    "resume_id": resume.id,
    "filename": file.filename,
    "skills": skills
}

@router.get("/")
def get_resume(db: Session = Depends(get_db)):

    resume = db.query(Resume).order_by(
        Resume.id.desc()
    ).first()

    if not resume:
        return {
            "message": "No resume found"
        }

    return {
        "id": resume.id,
        "filename": resume.filename,
        "skills": resume.skills.split(",")
    }