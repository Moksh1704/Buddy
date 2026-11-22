import logging
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlparse

logger = logging.getLogger(__name__)


class DeduplicationError(Exception):
    pass


@dataclass
class DeduplicationStats:
    total_jobs: int
    unique_jobs: int
    duplicates_removed: int


class JobDeduplicator:
    """Detects and removes duplicate jobs from a list of normalized job records."""

    def deduplicate(self, jobs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Remove duplicate jobs from a list of normalized job dictionaries.

        Args:
            jobs: A list of normalized job dictionaries.

        Returns:
            A list of unique jobs, preserving the order of first occurrence.

        Raises:
            DeduplicationError: If deduplication fails unexpectedly.
        """
        unique_jobs, _ = self.deduplicate_with_stats(jobs)
        return unique_jobs

    def deduplicate_with_stats(
        self, jobs: list[dict[str, Any]]
    ) -> tuple[list[dict[str, Any]], DeduplicationStats]:
        """Remove duplicate jobs and return statistics about the operation.

        Args:
            jobs: A list of normalized job dictionaries.

        Returns:
            A tuple of (unique_jobs, DeduplicationStats).

        Raises:
            DeduplicationError: If deduplication fails unexpectedly.
        """
        try:
            seen_job_ids: set[str] = set()
            seen_job_urls: set[str] = set()
            seen_company_title_location: set[str] = set()
            seen_company_title_work_mode: set[str] = set()

            unique_jobs: list[dict[str, Any]] = []
            duplicates_removed = 0

            for job in jobs:
                if self._is_duplicate(
                    job,
                    seen_job_ids,
                    seen_job_urls,
                    seen_company_title_location,
                    seen_company_title_work_mode,
                ):
                    duplicates_removed += 1
                    continue

                self._register_signatures(
                    job,
                    seen_job_ids,
                    seen_job_urls,
                    seen_company_title_location,
                    seen_company_title_work_mode,
                )
                unique_jobs.append(job)

            stats = DeduplicationStats(
                total_jobs=len(jobs),
                unique_jobs=len(unique_jobs),
                duplicates_removed=duplicates_removed,
            )

            logger.info(
                "Deduplication complete: total_jobs=%d, unique_jobs=%d, duplicates_removed=%d",
                stats.total_jobs,
                stats.unique_jobs,
                stats.duplicates_removed,
            )

            return unique_jobs, stats
        except Exception as exc:
            logger.error("Failed to deduplicate jobs: %s", exc)
            raise DeduplicationError("Failed to deduplicate jobs") from exc

    def _is_duplicate(
        self,
        job: dict[str, Any],
        seen_job_ids: set[str],
        seen_job_urls: set[str],
        seen_company_title_location: set[str],
        seen_company_title_work_mode: set[str],
    ) -> bool:
        """Determine whether a job matches an already-seen job signature."""
        provider_job_id = self._normalize_text(job.get("provider_job_id"))
        if provider_job_id and provider_job_id in seen_job_ids:
            return True

        job_url = self._normalize_url(job.get("job_url"))
        if job_url and job_url in seen_job_urls:
            return True

        company_title_location = self._generate_signature(
            job.get("company"), job.get("title"), job.get("location")
        )
        if company_title_location and company_title_location in seen_company_title_location:
            return True

        company_title_work_mode = self._generate_signature(
            job.get("company"), job.get("title"), job.get("work_mode")
        )
        if company_title_work_mode and company_title_work_mode in seen_company_title_work_mode:
            return True

        return False

    def _register_signatures(
        self,
        job: dict[str, Any],
        seen_job_ids: set[str],
        seen_job_urls: set[str],
        seen_company_title_location: set[str],
        seen_company_title_work_mode: set[str],
    ) -> None:
        """Register all signature variants for a newly accepted unique job."""
        provider_job_id = self._normalize_text(job.get("provider_job_id"))
        if provider_job_id:
            seen_job_ids.add(provider_job_id)

        job_url = self._normalize_url(job.get("job_url"))
        if job_url:
            seen_job_urls.add(job_url)

        company_title_location = self._generate_signature(
            job.get("company"), job.get("title"), job.get("location")
        )
        if company_title_location:
            seen_company_title_location.add(company_title_location)

        company_title_work_mode = self._generate_signature(
            job.get("company"), job.get("title"), job.get("work_mode")
        )
        if company_title_work_mode:
            seen_company_title_work_mode.add(company_title_work_mode)

    def _normalize_text(self, value: Any) -> str | None:
        """Normalize a text value for comparison: lowercase and trimmed."""
        if value is None:
            return None
        text = str(value).strip().lower()
        return text if text else None

    def _normalize_url(self, value: Any) -> str | None:
        """Normalize a URL for comparison: lowercase, trimmed, no trailing slash."""
        if value is None:
            return None

        text = str(value).strip().lower()
        if not text:
            return None

        parsed = urlparse(text)
        normalized_path = parsed.path.rstrip("/")
        normalized = f"{parsed.scheme}://{parsed.netloc}{normalized_path}"

        return normalized if parsed.netloc else text.rstrip("/")

    def _generate_signature(self, *parts: Any) -> str | None:
        """Generate a composite signature string from normalized parts."""
        normalized_parts: list[str] = []

        for part in parts:
            normalized_part = self._normalize_text(part)
            if not normalized_part:
                return None
            normalized_parts.append(normalized_part)

        return "|".join(normalized_parts)