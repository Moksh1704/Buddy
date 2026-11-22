import logging
import os
import uuid
from datetime import datetime, timezone

from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.resume import Resume
from app.services.parser import ResumeParser, ResumeParsingError

logger = logging.getLogger(__name__)

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",
    "binary/octet-stream",
}


class ResumeValidationError(Exception):
    pass


class ResumeNotFoundError(Exception):
    pass


class ResumeStorageError(Exception):
    pass


class ResumeService:
    def __init__(self, db: Session) -> None:
        self._db = db
        self._parser = ResumeParser()

    def upload_resume(self, file: UploadFile) -> Resume:
        self._validate_file(file)

        contents = file.file.read()
        file_size = len(contents)
        self._validate_file_size(file_size)

        stored_filename = self._generate_stored_filename(file.filename)
        file_path = os.path.join(settings.UPLOAD_DIR, stored_filename)

        self._replace_previous_resume()

        self._save_file_to_disk(file_path, contents)

        try:
            parsed_text = self._parser.extract_text(file_path)
        except ResumeParsingError as exc:
            self._delete_file_from_disk(file_path)
            logger.error("Failed to parse uploaded resume %s: %s", file_path, exc)
            raise

        resume = Resume(
            original_filename=file.filename or stored_filename,
            stored_filename=stored_filename,
            file_path=file_path,
            parsed_text=parsed_text,
            mime_type="application/pdf",
            file_size=file_size,
            is_active=True,
        )

        try:
            self._db.add(resume)
            self._db.commit()
            self._db.refresh(resume)
        except Exception as exc:
            self._db.rollback()
            self._delete_file_from_disk(file_path)
            logger.error("Failed to persist resume record: %s", exc)
            raise ResumeStorageError("Failed to save resume to database") from exc

        return resume

    def get_active_resume(self) -> Resume | None:
        statement = select(Resume).where(Resume.is_active.is_(True))
        return self._db.execute(statement).scalar_one_or_none()

    def save_analysis(self, resume: Resume, analysis: dict) -> Resume:
        """Persist a generated ATS analysis onto its resume row.

        Called once, right after ATSService generates an analysis, so that
        GET /resume/ can return it later without re-running the AI.
        """
        resume.ats_analysis = analysis
        resume.ats_analyzed_at = datetime.now(timezone.utc)

        try:
            self._db.add(resume)
            self._db.commit()
            self._db.refresh(resume)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to persist ATS analysis: %s", exc)
            raise ResumeStorageError("Failed to save ATS analysis to database") from exc

        return resume

    def delete_resume(self) -> bool:
        resume = self.get_active_resume()
        if resume is None:
            raise ResumeNotFoundError("No active resume exists")

        self._delete_file_from_disk(resume.file_path)

        try:
            self._db.delete(resume)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to delete resume record: %s", exc)
            raise ResumeStorageError("Failed to delete resume from database") from exc

        return True

    def download_resume(self) -> str:
        resume = self.get_active_resume()
        if resume is None:
            raise ResumeNotFoundError("No active resume exists")

        if not os.path.isfile(resume.file_path):
            logger.error("Resume file missing from disk: %s", resume.file_path)
            raise ResumeStorageError(f"Resume file missing from disk: {resume.file_path}")

        return resume.file_path

    def _validate_file(self, file: UploadFile) -> None:
        if file is None or not file.filename:
            raise ResumeValidationError("No file was uploaded")

        is_pdf_ext = file.filename.lower().endswith(".pdf")
        is_pdf_mime = file.content_type in ALLOWED_MIME_TYPES or file.content_type is None

        if not (is_pdf_ext or is_pdf_mime):
            raise ResumeValidationError(
                f"Invalid file type: {file.content_type}. Only PDF files are accepted."
            )

    def _validate_file_size(self, file_size: int) -> None:
        max_size_bytes = settings.MAX_UPLOAD_SIZE
        if file_size == 0:
            raise ResumeValidationError("Uploaded file is empty")
        if file_size > max_size_bytes:
            raise ResumeValidationError(
                f"File size {file_size} bytes exceeds the maximum allowed "
                f"size of {settings.MAX_UPLOAD_SIZE // (1024 * 1024)}MB"
            )

    def _generate_stored_filename(self, original_filename: str | None) -> str:
        unique_id = uuid.uuid4().hex
        return f"{unique_id}.pdf"

    def _replace_previous_resume(self) -> None:
        previous_resume = self.get_active_resume()
        if previous_resume is None:
            return

        self._delete_file_from_disk(previous_resume.file_path)

        try:
            self._db.delete(previous_resume)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to delete previous resume record: %s", exc)
            raise ResumeStorageError(
                "Failed to remove previous resume from database"
            ) from exc

    def _save_file_to_disk(self, file_path: str, contents: bytes) -> None:
        try:
            os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
            with open(file_path, "wb") as buffer:
                buffer.write(contents)
        except OSError as exc:
            logger.error("Failed to write file to disk %s: %s", file_path, exc)
            raise ResumeStorageError(f"Failed to save file to disk: {file_path}") from exc

    def _delete_file_from_disk(self, file_path: str) -> None:
        try:
            if file_path and os.path.isfile(file_path):
                os.remove(file_path)
        except OSError as exc:
            logger.error("Failed to delete file from disk %s: %s", file_path, exc)
            raise ResumeStorageError(f"Failed to delete file from disk: {file_path}") from exc