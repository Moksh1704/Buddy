import logging
import re

from app.services.scraper import JobScraper, ScraperError

logger = logging.getLogger(__name__)

LINKEDIN_JOB_URL_PATTERN = re.compile(r"linkedin\.com/jobs/view/", re.IGNORECASE)


class LinkedInFetchError(Exception):
    pass


class LinkedInFetcher:
    def __init__(self) -> None:
        self._scraper = JobScraper()

    def fetch_job_description(self, url: str) -> str:
        if not url:
            raise LinkedInFetchError("LinkedIn job URL must not be empty")

        if not self._is_linkedin_job_url(url):
            raise LinkedInFetchError(f"URL is not a valid LinkedIn job URL: {url}")

        try:
            text = self._scraper.fetch_text(url)
        except ScraperError as exc:
            logger.error("Failed to fetch LinkedIn job description from %s: %s", url, exc)
            raise LinkedInFetchError(
                f"Failed to fetch job description from LinkedIn URL: {url}"
            ) from exc

        return text

    def _is_linkedin_job_url(self, url: str) -> bool:
        return bool(LINKEDIN_JOB_URL_PATTERN.search(url))