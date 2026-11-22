from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.schemas import ATSAnalysisResponse
from app.services.ats_service import (
    ATSAnalysisError,
    ATSInvalidResponseError,
    ATSResumeMissingError,
    ATSService,
)
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/ats", tags=["ATS"])


def _get_ats_service(db: Session = Depends(get_db)) -> ATSService:
    resume_service = ResumeService(db)
    return ATSService(resume_service)


@router.post("/analyze", response_model=ATSAnalysisResponse)
def analyze_resume(service: ATSService = Depends(_get_ats_service)) -> ATSAnalysisResponse:
    try:
        result = service.analyze_resume()
    except ATSResumeMissingError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ATSInvalidResponseError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc
    except ATSAnalysisError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return ATSAnalysisResponse(**result)


@router.get("/latest", response_model=ATSAnalysisResponse)
def get_latest_analysis(service: ATSService = Depends(_get_ats_service)) -> ATSAnalysisResponse:
    try:
        result = service.analyze_resume()
    except ATSResumeMissingError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ATSInvalidResponseError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc
    except ATSAnalysisError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return ATSAnalysisResponse(**result)