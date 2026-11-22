from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.profile import (
    ProfileCreateRequest,
    ProfileResponse,
    ProfileUpdateRequest,
)
from app.services.profile_service import (
    ProfileAlreadyExistsError,
    ProfileNotFoundError,
    ProfileService,
    ProfileValidationError,
)

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.post("/", response_model=ProfileResponse, status_code=status.HTTP_201_CREATED)
def create_profile(
    payload: ProfileCreateRequest, db: Session = Depends(get_db)
) -> ProfileResponse:
    """Create the candidate profile."""
    service = ProfileService(db)
    try:
        profile = service.create_profile(payload)
    except ProfileAlreadyExistsError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=str(exc)
        ) from exc
    except ProfileValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc

    return profile


@router.get("/", response_model=ProfileResponse)
def get_profile(db: Session = Depends(get_db)) -> ProfileResponse:
    """Return the candidate profile."""
    service = ProfileService(db)
    try:
        profile = service.get_profile()
    except ProfileNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc

    return profile


@router.patch("/", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdateRequest, db: Session = Depends(get_db)
) -> ProfileResponse:
    """Update the candidate profile with only the supplied fields."""
    service = ProfileService(db)
    try:
        profile = service.update_profile(payload)
    except ProfileNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except ProfileValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc

    return profile


@router.delete("/", status_code=status.HTTP_200_OK)
def delete_profile(db: Session = Depends(get_db)) -> dict:
    """Delete the candidate profile."""
    service = ProfileService(db)
    try:
        service.delete_profile()
    except ProfileNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc

    return {"success": True, "message": "Profile deleted successfully"}