import logging
from abc import ABC, abstractmethod
from typing import Any


class JobProviderError(Exception):
    pass


class ProviderConnectionError(JobProviderError):
    pass


class InvalidProviderResponse(JobProviderError):
    pass


class RateLimitExceeded(JobProviderError):
    pass


class AuthenticationError(JobProviderError):
    pass


class BaseJobProvider(ABC):
    """Abstract base class defining the contract every job provider must implement.

    Concrete providers (LinkedIn, Naukri, Indeed, Wellfound, Internshala,
    Foundit, etc.) must inherit from this class and implement all abstract
    methods. This class defines the interface only; it contains no scraping,
    networking, database, or AI logic.
    """

    provider_name: str
    provider_version: str
    provider_url: str

    def __init__(self) -> None:
        """Initialize the provider and its logger."""
        self._logger = logging.getLogger(self.__class__.__module__)

    @abstractmethod
    def fetch_jobs(
        self,
        candidate_profile: dict[str, Any],
        search_keywords: list[str],
        preferred_locations: list[str],
        work_modes: list[str],
        job_types: list[str],
        experience_years: float | None,
        limit: int,
    ) -> list[dict[str, Any]]:
        """Fetch raw job listings from the provider.

        Args:
            candidate_profile: Structured candidate profile data used to
                tailor the search.
            search_keywords: Keywords to search for (e.g. job titles,
                skills).
            preferred_locations: Locations the candidate is interested in.
            work_modes: Preferred work modes (e.g. remote, hybrid, onsite).
            job_types: Preferred job types (e.g. full_time, internship).
            experience_years: Candidate's years of experience, if relevant
                to the search.
            limit: Maximum number of jobs to fetch.

        Returns:
            A list of raw job records as returned by the provider, with no
            normalization applied.

        Raises:
            ProviderConnectionError: If the provider could not be reached.
            RateLimitExceeded: If the provider's rate limit was exceeded.
            AuthenticationError: If authentication with the provider failed.
            InvalidProviderResponse: If the provider returned an invalid
                response.
        """
        raise NotImplementedError

    @abstractmethod
    def validate_response(self, response: Any) -> None:
        """Validate a raw response returned by the provider.

        Implementations must check for an empty response, invalid JSON,
        and missing mandatory fields, raising InvalidProviderResponse when
        validation fails.

        Args:
            response: The raw response returned by the provider.

        Raises:
            InvalidProviderResponse: If the response is empty, malformed,
                or missing mandatory fields.
        """
        raise NotImplementedError

    @abstractmethod
    def normalize_response(self, response: Any) -> list[dict[str, Any]]:
        """Guarantee the provider response is returned as a list.

        This method does not perform field-level normalization; that is
        the responsibility of a separate normalizer module. It only
        ensures a consistent list return type across all providers.

        Args:
            response: The raw response returned by the provider.

        Returns:
            The response coerced into a list of raw job records.
        """
        raise NotImplementedError

    def log_info(self, message: str) -> None:
        """Log an informational message on behalf of the provider."""
        self._logger.info("[%s] %s", self.provider_name, message)

    def log_error(self, message: str) -> None:
        """Log an error message on behalf of the provider."""
        self._logger.error("[%s] %s", self.provider_name, message)

    def log_warning(self, message: str) -> None:
        """Log a warning message on behalf of the provider."""
        self._logger.warning("[%s] %s", self.provider_name, message)