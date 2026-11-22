import logging

import requests
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

DEFAULT_TIMEOUT_SECONDS = 10
DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    )
}


class ScraperError(Exception):
    pass


class JobScraper:
    def fetch_html(self, url: str) -> str:
        if not url:
            raise ScraperError("URL must not be empty")

        try:
            response = requests.get(
                url, headers=DEFAULT_HEADERS, timeout=DEFAULT_TIMEOUT_SECONDS
            )
            response.raise_for_status()
        except requests.RequestException as exc:
            logger.error("Failed to fetch URL %s: %s", url, exc)
            raise ScraperError(f"Failed to fetch URL: {url}") from exc

        return response.text

    def extract_text(self, html: str) -> str:
        if not html:
            raise ScraperError("HTML content must not be empty")

        try:
            soup = BeautifulSoup(html, "html.parser")
            for tag in soup(["script", "style", "noscript"]):
                tag.decompose()

            text = soup.get_text(separator="\n")
            lines = [line.strip() for line in text.splitlines()]
            cleaned_text = "\n".join(line for line in lines if line)
        except Exception as exc:
            logger.error("Failed to extract text from HTML: %s", exc)
            raise ScraperError("Failed to extract text from HTML") from exc

        if not cleaned_text:
            raise ScraperError("No extractable text found in HTML")

        return cleaned_text

    def fetch_text(self, url: str) -> str:
        html = self.fetch_html(url)
        return self.extract_text(html)