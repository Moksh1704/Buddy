import logging
import os

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.ats_service import (
    ATSAnalysisError,
    ATSInvalidResponseError,
    ATSResumeMissingError,
    ATSService,
)
from app.services.resume_service import (
    ResumeNotFoundError,
    ResumeService,
    ResumeStorageError,
    ResumeValidationError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/resume", tags=["Resume"])


def _resume_to_dict(resume) -> dict:
    return {
        "id": str(resume.id),
        "original_filename": resume.original_filename,
        "stored_filename": resume.stored_filename,
        "mime_type": resume.mime_type,
        "file_size": resume.file_size,
        "is_active": resume.is_active,
        "parsed_text": resume.parsed_text,
        "created_at": resume.created_at,
        "updated_at": resume.updated_at,
    }


@router.post("/upload", status_code=status.HTTP_201_CREATED)
def upload_resume(file: UploadFile, db: Session = Depends(get_db)) -> dict:
    service = ResumeService(db)
    try:
        resume = service.upload_resume(file)
    except ResumeValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail=str(exc)
        ) from exc
    except ResumeStorageError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    # Decoupled upload: return immediately after file is saved and text is extracted.
    # ATS analysis is run independently via POST /ats/analyze to prevent long HTTP hangs.
    return {"success": True, "resume": _resume_to_dict(resume), "analysis": None}


@router.get("/")
def get_active_resume(db: Session = Depends(get_db)) -> dict:
    service = ResumeService(db)
    resume = service.get_active_resume()
    if resume is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="No active resume exists"
        )

    # Returns whatever analysis was stored at upload time. Never calls the
    # AI here — resume.ats_analysis is None if no analysis has succeeded yet.
    return {"resume": _resume_to_dict(resume), "analysis": resume.ats_analysis}


@router.get("/download")
def download_resume(db: Session = Depends(get_db)) -> FileResponse:
    service = ResumeService(db)
    try:
        file_path = service.download_resume()
    except ResumeNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ResumeStorageError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return FileResponse(
        path=file_path,
        filename=os.path.basename(file_path),
        media_type="application/pdf",
    )


@router.delete("/")
def delete_resume(db: Session = Depends(get_db)) -> dict:
    service = ResumeService(db)
    try:
        service.delete_resume()
    except ResumeNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ResumeStorageError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return {"success": True, "message": "Resume deleted successfully"}