import logging
import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.application import Application

logger = logging.getLogger(__name__)


class ApplicationNotFoundError(Exception):
    pass


class ApplicationPersistenceError(Exception):
    pass


class TrackerService:
    def __init__(self, db: Session) -> None:
        self._db = db

    def create_application(
        self,
        job_title: str,
        company: str,
        job_id: uuid.UUID | None = None,
        status: str = "applied",
        applied_at: datetime | None = None,
        notes: str | None = None,
    ) -> Application:
        application = Application(
            job_id=job_id,
            job_title=job_title,
            company=company,
            status=status,
            notes=notes,
        )
        if applied_at is not None:
            application.applied_at = applied_at

        try:
            self._db.add(application)
            self._db.commit()
            self._db.refresh(application)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to create application record: %s", exc)
            raise ApplicationPersistenceError(
                "Failed to save application to database"
            ) from exc

        return application

    def get_application(self, application_id: uuid.UUID) -> Application:
        application = self._db.get(Application, application_id)
        if application is None:
            raise ApplicationNotFoundError(f"Application not found: {application_id}")
        return application

    def list_applications(
        self, limit: int = 50, offset: int = 0, status: str | None = None
    ) -> list[Application]:
        statement = select(Application).order_by(Application.applied_at.desc())

        if status is not None:
            statement = statement.where(Application.status == status)

        statement = statement.limit(limit).offset(offset)

        return list(self._db.execute(statement).scalars().all())

    def update_application_status(
        self, application_id: uuid.UUID, status: str
    ) -> Application:
        application = self.get_application(application_id)
        application.status = status

        try:
            self._db.commit()
            self._db.refresh(application)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to update application status: %s", exc)
            raise ApplicationPersistenceError(
                "Failed to update application status"
            ) from exc

        return application

    def update_application_notes(
        self, application_id: uuid.UUID, notes: str | None
    ) -> Application:
        application = self.get_application(application_id)
        application.notes = notes

        try:
            self._db.commit()
            self._db.refresh(application)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to update application notes: %s", exc)
            raise ApplicationPersistenceError(
                "Failed to update application notes"
            ) from exc

        return application

    def delete_application(self, application_id: uuid.UUID) -> bool:
        application = self.get_application(application_id)

        try:
            self._db.delete(application)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to delete application record: %s", exc)
            raise ApplicationPersistenceError(
                "Failed to delete application from database"
            ) from exc

        return True