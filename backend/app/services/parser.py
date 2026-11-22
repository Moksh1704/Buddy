import logging
import os

import fitz

logger = logging.getLogger(__name__)


class ResumeParsingError(Exception):
    pass


class ResumeParser:
    def extract_text(self, pdf_path: str) -> str:
        if not os.path.isfile(pdf_path):
            logger.error("PDF file not found: %s", pdf_path)
            raise ResumeParsingError(f"File not found: {pdf_path}")

        document = self._open_document(pdf_path)

        try:
            pages_text = self._extract_pages(document, pdf_path)
        finally:
            document.close()

        extracted_text = "\n".join(pages_text).strip()

        if not extracted_text:
            logger.error("No extractable text found in PDF: %s", pdf_path)
            raise ResumeParsingError(
                f"No extractable text found in PDF: {pdf_path}"
            )

        return extracted_text

    def _open_document(self, pdf_path: str) -> fitz.Document:
        try:
            document = fitz.open(pdf_path)
        except Exception as exc:
            logger.error("Failed to open PDF %s: %s", pdf_path, exc)
            raise ResumeParsingError(
                f"Invalid or corrupted PDF: {pdf_path}"
            ) from exc

        if document.page_count == 0:
            document.close()
            logger.error("PDF has no pages: %s", pdf_path)
            raise ResumeParsingError(f"PDF has no pages: {pdf_path}")

        return document

    def _extract_pages(self, document: fitz.Document, pdf_path: str) -> list[str]:
        pages_text: list[str] = []

        for page_index in range(document.page_count):
            try:
                page = document.load_page(page_index)
                page_text = page.get_text("text")
                pages_text.append(page_text.strip())
            except Exception as exc:
                logger.error(
                    "Failed to extract text from page %d of %s: %s",
                    page_index,
                    pdf_path,
                    exc,
                )
                raise ResumeParsingError(
                    f"Failed to extract text from page {page_index} of {pdf_path}"
                ) from exc

        return pages_text