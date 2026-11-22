import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.schemas.profile import ProfileCreateRequest, ProfileUpdateRequest

logger = logging.getLogger(__name__)


class ProfileError(Exception):
    pass


class ProfileAlreadyExistsError(ProfileError):
    pass


class ProfileNotFoundError(ProfileError):
    pass


class ProfileValidationError(ProfileError):
    pass


class ProfileService:
    def __init__(self, db: Session) -> None:
        self._db = db

    def create_profile(self, payload: ProfileCreateRequest) -> Profile:
        """Create the candidate profile.

        Raises ProfileAlreadyExistsError if a profile already exists.
        """
        if self.profile_exists():
            raise ProfileAlreadyExistsError("A profile already exists")

        self._validate_salary_range(
            payload.expected_salary_min, payload.expected_salary_max
        )
        self._validate_experience(payload.total_experience_years)
        self._validate_notice_period(payload.notice_period_days)

        preferences = payload.preferences

        profile = Profile(
            full_name=payload.full_name,
            email=payload.email,
            phone=payload.phone,
            total_experience_years=payload.total_experience_years,
            highest_degree=payload.highest_degree,
            preferred_roles=preferences.preferred_roles if preferences else None,
            preferred_locations=preferences.preferred_locations if preferences else None,
            preferred_work_modes=preferences.preferred_work_modes if preferences else None,
            preferred_job_types=preferences.preferred_job_types if preferences else None,
            skills=preferences.skills if preferences else None,
            expected_salary_min=payload.expected_salary_min,
            expected_salary_max=payload.expected_salary_max,
            notice_period_days=payload.notice_period_days,
            visa_required=payload.visa_required,
            remote_only=payload.remote_only,
            linkedin_url=str(payload.linkedin_url) if payload.linkedin_url else None,
            github_url=str(payload.github_url) if payload.github_url else None,
            portfolio_url=str(payload.portfolio_url) if payload.portfolio_url else None,
        )

        try:
            self._db.add(profile)
            self._db.commit()
            self._db.refresh(profile)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to create profile: %s", exc)
            raise ProfileError("Failed to create profile") from exc

        return profile

    def get_profile(self) -> Profile:
        """Return the candidate profile.

        Raises ProfileNotFoundError if none exists.
        """
        statement = select(Profile).limit(1)
        profile = self._db.execute(statement).scalar_one_or_none()

        if profile is None:
            raise ProfileNotFoundError("No profile exists")

        return profile

    def update_profile(self, payload: ProfileUpdateRequest) -> Profile:
        """Update the candidate profile with only the supplied fields.

        Raises ProfileNotFoundError if none exists.
        """
        profile = self.get_profile()

        if payload.total_experience_years is not None:
            self._validate_experience(payload.total_experience_years)

        if payload.notice_period_days is not None:
            self._validate_notice_period(payload.notice_period_days)

        salary_min = (
            payload.expected_salary_min
            if payload.expected_salary_min is not None
            else profile.expected_salary_min
        )
        salary_max = (
            payload.expected_salary_max
            if payload.expected_salary_max is not None
            else profile.expected_salary_max
        )
        self._validate_salary_range(salary_min, salary_max)

        if payload.full_name is not None:
            profile.full_name = payload.full_name
        if payload.email is not None:
            profile.email = payload.email
        if payload.phone is not None:
            profile.phone = payload.phone
        if payload.total_experience_years is not None:
            profile.total_experience_years = payload.total_experience_years
        if payload.highest_degree is not None:
            profile.highest_degree = payload.highest_degree

        if payload.preferences is not None:
            preferences = payload.preferences
            if preferences.preferred_roles is not None:
                profile.preferred_roles = preferences.preferred_roles
            if preferences.preferred_locations is not None:
                profile.preferred_locations = preferences.preferred_locations
            if preferences.preferred_work_modes is not None:
                profile.preferred_work_modes = preferences.preferred_work_modes
            if preferences.preferred_job_types is not None:
                profile.preferred_job_types = preferences.preferred_job_types
            if preferences.skills is not None:
                profile.skills = preferences.skills

        if payload.expected_salary_min is not None:
            profile.expected_salary_min = payload.expected_salary_min
        if payload.expected_salary_max is not None:
            profile.expected_salary_max = payload.expected_salary_max
        if payload.notice_period_days is not None:
            profile.notice_period_days = payload.notice_period_days
        if payload.visa_required is not None:
            profile.visa_required = payload.visa_required
        if payload.remote_only is not None:
            profile.remote_only = payload.remote_only
        if payload.linkedin_url is not None:
            profile.linkedin_url = str(payload.linkedin_url)
        if payload.github_url is not None:
            profile.github_url = str(payload.github_url)
        if payload.portfolio_url is not None:
            profile.portfolio_url = str(payload.portfolio_url)

        try:
            self._db.commit()
            self._db.refresh(profile)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to update profile: %s", exc)
            raise ProfileError("Failed to update profile") from exc

        return profile

    def delete_profile(self) -> bool:
        """Delete the candidate profile.

        Raises ProfileNotFoundError if none exists.
        """
        profile = self.get_profile()

        try:
            self._db.delete(profile)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to delete profile: %s", exc)
            raise ProfileError("Failed to delete profile") from exc

        return True

    def profile_exists(self) -> bool:
        """Return True if a candidate profile already exists."""
        statement = select(Profile.id).limit(1)
        return self._db.execute(statement).scalar_one_or_none() is not None

    def _validate_salary_range(
        self, salary_min: int | None, salary_max: int | None
    ) -> None:
        """Validate that salary values are non-negative and consistent."""
        if salary_min is not None and salary_min < 0:
            raise ProfileValidationError("Minimum salary cannot be negative")
        if salary_max is not None and salary_max < 0:
            raise ProfileValidationError("Maximum salary cannot be negative")
        if salary_min is not None and salary_max is not None and salary_min > salary_max:
            raise ProfileValidationError(
                "Minimum salary cannot be greater than maximum salary"
            )

    def _validate_experience(self, years: float | None) -> None:
        """Validate that experience years are non-negative."""
        if years is not None and years < 0:
            raise ProfileValidationError("Experience years cannot be negative")

    def _validate_notice_period(self, days: int | None) -> None:
        """Validate that notice period days are non-negative."""
        if days is not None and days < 0:
            raise ProfileValidationError("Notice period cannot be negative")