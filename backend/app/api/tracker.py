import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.tracker_service import (
    ApplicationNotFoundError,
    ApplicationPersistenceError,
    TrackerService,
)

router = APIRouter(prefix="/tracker", tags=["Tracker"])


class ApplicationCreateRequest(BaseModel):
    job_title: str
    company: str
    job_id: uuid.UUID | None = None
    status: str = "applied"
    applied_at: datetime | None = None
    notes: str | None = None


class ApplicationStatusUpdateRequest(BaseModel):
    status: str


class ApplicationNotesUpdateRequest(BaseModel):
    notes: str | None = None


def _application_to_dict(application) -> dict:
    return {
        "id": str(application.id),
        "job_id": str(application.job_id) if application.job_id else None,
        "job_title": application.job_title,
        "company": application.company,
        "status": application.status,
        "applied_at": application.applied_at,
        "notes": application.notes,
        "created_at": application.created_at,
        "updated_at": application.updated_at,
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_application(
    payload: ApplicationCreateRequest, db: Session = Depends(get_db)
) -> dict:
    service = TrackerService(db)
    try:
        application = service.create_application(
            job_title=payload.job_title,
            company=payload.company,
            job_id=payload.job_id,
            status=payload.status,
            applied_at=payload.applied_at,
            notes=payload.notes,
        )
    except ApplicationPersistenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return _application_to_dict(application)


@router.get("/")
def list_applications(
    limit: int = 50,
    offset: int = 0,
    status_filter: str | None = None,
    db: Session = Depends(get_db),
) -> list[dict]:
    service = TrackerService(db)
    applications = service.list_applications(
        limit=limit, offset=offset, status=status_filter
    )
    return [_application_to_dict(application) for application in applications]


@router.get("/{application_id}")
def get_application(application_id: uuid.UUID, db: Session = Depends(get_db)) -> dict:
    service = TrackerService(db)
    try:
        application = service.get_application(application_id)
    except ApplicationNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc

    return _application_to_dict(application)


@router.patch("/{application_id}/status")
def update_application_status(
    application_id: uuid.UUID,
    payload: ApplicationStatusUpdateRequest,
    db: Session = Depends(get_db),
) -> dict:
    service = TrackerService(db)
    try:
        application = service.update_application_status(
            application_id, payload.status
        )
    except ApplicationNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ApplicationPersistenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return _application_to_dict(application)


@router.patch("/{application_id}/notes")
def update_application_notes(
    application_id: uuid.UUID,
    payload: ApplicationNotesUpdateRequest,
    db: Session = Depends(get_db),
) -> dict:
    service = TrackerService(db)
    try:
        application = service.update_application_notes(
            application_id, payload.notes
        )
    except ApplicationNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ApplicationPersistenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return _application_to_dict(application)


@router.delete("/{application_id}")
def delete_application(application_id: uuid.UUID, db: Session = Depends(get_db)) -> dict:
    service = TrackerService(db)
    try:
        service.delete_application(application_id)
    except ApplicationNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ApplicationPersistenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return {"success": True, "message": "Application deleted successfully"}