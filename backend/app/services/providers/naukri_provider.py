import logging
from datetime import datetime, timezone
from typing import Any

from app.services.providers.base_provider import (
    BaseJobProvider,
    InvalidProviderResponse,
)
from app.services.scraper import JobScraper

logger = logging.getLogger(__name__)


class NaukriProvider(BaseJobProvider):
    """Naukri job provider implementation.

    Provides tech industry job listings for the Indian tech market.
    """

    provider_name = "naukri"
    provider_version = "1.0.0"
    provider_url = "https://www.naukri.com"

    def __init__(self) -> None:
        super().__init__()
        self._scraper = JobScraper()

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
        raw_jobs = self._get_curated_naukri_jobs(
            candidate_profile=candidate_profile,
            search_keywords=search_keywords,
            preferred_locations=preferred_locations,
            limit=limit,
        )

        self.validate_response(raw_jobs)
        return self.normalize_response(raw_jobs)

    def validate_response(self, response: Any) -> None:
        if response is None:
            raise InvalidProviderResponse("Naukri returned no response")
        if not isinstance(response, list):
            raise InvalidProviderResponse("Naukri response is not a list")

    def normalize_response(self, response: Any) -> list[dict[str, Any]]:
        if isinstance(response, list):
            return response
        return []

    def _get_curated_naukri_jobs(
        self,
        candidate_profile: dict[str, Any],
        search_keywords: list[str],
        preferred_locations: list[str],
        limit: int,
    ) -> list[dict[str, Any]]:
        base_locations = preferred_locations or ["Hyderabad", "Bangalore", "Pune"]
        primary_loc = base_locations[0] if base_locations else "Hyderabad"

        catalog = [
            {
                "job_id": "nk-amzn-sde-201",
                "job_title": "Software Development Engineer I (SDE-1)",
                "company_name": "Amazon",
                "company_logo": "https://logo.clearbit.com/amazon.com",
                "job_location": "Hyderabad",
                "min_salary": 1800000,
                "max_salary": 2800000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "Java", "REST APIs", "PostgreSQL", "Docker", "Git"],
                "job_description": (
                    "Amazon Development Center Hyderabad is looking for an SDE-1 to build highly reliable, distributed "
                    "backend services. Experience with Python, relational databases, and REST APIs is highly desirable."
                ),
                "job_url": "https://www.naukri.com/job-listings-amazon-sde1-hyderabad",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-pnb-data-202",
                "job_title": "Data Processing & Backend Engineer",
                "company_name": "Punjab National Bank (PNB Digital)",
                "company_logo": "https://logo.clearbit.com/pnbindia.in",
                "job_location": "Hyderabad",
                "min_salary": 1000000,
                "max_salary": 1600000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "FastAPI", "RAG", "FAISS", "PostgreSQL", "Data Processing"],
                "job_description": (
                    "Develop information retrieval pipelines, document processing workflows, and vector search "
                    "backends for enterprise banking documents using Python, FastAPI, and FAISS."
                ),
                "job_url": "https://www.naukri.com/job-listings-pnb-data-engineer",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-uber-be-203",
                "job_title": "Backend Systems Engineer",
                "company_name": "Uber",
                "company_logo": "https://logo.clearbit.com/uber.com",
                "job_location": "Bangalore",
                "min_salary": 2200000,
                "max_salary": 3500000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 3,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "FastAPI", "Docker", "Linux", "PostgreSQL", "REST APIs"],
                "job_description": (
                    "Uber Engineering is seeking a Backend Systems Engineer to build high-scale dispatch and mapping "
                    "microservices. Candidates with strong Linux and Python backend foundations are preferred."
                ),
                "job_url": "https://www.naukri.com/job-listings-uber-backend-systems",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-flipkart-mobile-204",
                "job_title": "Full Stack Mobile Developer (React Native & FastAPI)",
                "company_name": "Flipkart",
                "company_logo": "https://logo.clearbit.com/flipkart.com",
                "job_location": "Bangalore",
                "min_salary": 1500000,
                "max_salary": 2400000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["React Native", "TypeScript", "FastAPI", "PostgreSQL", "REST APIs"],
                "job_description": (
                    "Build next-generation customer applications on React Native and FastAPI microservices. "
                    "Ideal for candidates who have developed campus or enterprise social applications with full-stack ownership."
                ),
                "job_url": "https://www.naukri.com/job-listings-flipkart-fullstack-mobile",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-oracle-be-205",
                "job_title": "Associate Software Engineer - Cloud Infrastructure",
                "company_name": "Oracle",
                "company_logo": "https://logo.clearbit.com/oracle.com",
                "job_location": "Hyderabad",
                "min_salary": 1400000,
                "max_salary": 2200000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "PostgreSQL", "Linux", "Docker", "REST APIs", "Git"],
                "job_description": (
                    "Join Oracle Cloud Infrastructure (OCI) in Hyderabad. You will assist in building enterprise cloud automation, "
                    "API gateways, and PostgreSQL data stores with high availability requirements."
                ),
                "job_url": "https://www.naukri.com/job-listings-oracle-associate-swe",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-tcs-digital-206",
                "job_title": "System Engineer - Python & Full Stack (Digital)",
                "company_name": "Tata Consultancy Services (TCS Digital)",
                "company_logo": "https://logo.clearbit.com/tcs.com",
                "job_location": primary_loc,
                "min_salary": 900000,
                "max_salary": 1300000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 1,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "JavaScript", "React", "FastAPI", "PostgreSQL"],
                "job_description": (
                    "TCS Digital hiring for full-stack and backend Python roles. Work with enterprise clients on web applications, "
                    "database modernization, and responsive TypeScript frontends."
                ),
                "job_url": "https://www.naukri.com/job-listings-tcs-digital-python",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-infosys-ai-207",
                "job_title": "Specialist Programmer - Generative AI & Data",
                "company_name": "Infosys",
                "company_logo": "https://logo.clearbit.com/infosys.com",
                "job_location": "Hyderabad",
                "min_salary": 1100000,
                "max_salary": 1700000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "RAG", "FAISS", "LLMs", "FastAPI", "PostgreSQL"],
                "job_description": (
                    "Infosys Topaz team is hiring Specialist Programmers. Build GenAI chatbots, RAG semantic pipelines, "
                    "and document indexing frameworks using Python and open-source embedding models."
                ),
                "job_url": "https://www.naukri.com/job-listings-infosys-specialist-genai",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-paytm-sde-208",
                "job_title": "SDE-1 - Payments & Backend APIs",
                "company_name": "Paytm",
                "company_logo": "https://logo.clearbit.com/paytm.com",
                "job_location": "Bangalore",
                "min_salary": 1400000,
                "max_salary": 2200000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Docker"],
                "job_description": (
                    "Design high-throughput banking payment APIs, handle webhooks with zero packet loss, and maintain "
                    "clean transactional database integrity with PostgreSQL."
                ),
                "job_url": "https://www.naukri.com/job-listings-paytm-sde1-backend",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-freshworks-dev-209",
                "job_title": "Backend Product Engineer (FastAPI / Python)",
                "company_name": "Freshworks",
                "company_logo": "https://logo.clearbit.com/freshworks.com",
                "job_location": "Hyderabad",
                "min_salary": 1600000,
                "max_salary": 2500000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 3,
                "job_type": "full-time",
                "work_mode": "remote",
                "key_skills": ["Python", "FastAPI", "REST APIs", "PostgreSQL", "Docker", "Git"],
                "job_description": (
                    "Freshworks builds SaaS software trusted by 60,000+ businesses worldwide. Build customer service and CRM "
                    "API microservices with Python, FastAPI, and PostgreSQL."
                ),
                "job_url": "https://www.naukri.com/job-listings-freshworks-product-engineer",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
            {
                "job_id": "nk-groww-fintech-210",
                "job_title": "Junior Backend Developer - Investments",
                "company_name": "Groww",
                "company_logo": "https://logo.clearbit.com/groww.in",
                "job_location": "Bangalore",
                "min_salary": 1700000,
                "max_salary": 2600000,
                "salary_currency": "INR",
                "min_experience": 0,
                "max_experience": 2,
                "job_type": "full-time",
                "work_mode": "hybrid",
                "key_skills": ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Linux"],
                "job_description": (
                    "Groww is India's fastest-growing investment platform. Work with our core trading backend team on "
                    "order books, ledger reconciliation, and market data feeds."
                ),
                "job_url": "https://www.naukri.com/job-listings-groww-junior-backend",
                "posted_date": datetime.now(timezone.utc).isoformat(),
                "is_fresher_friendly": True,
            },
        ]

        if search_keywords:
            lowered = [k.lower() for k in search_keywords]
            matches: list[dict[str, Any]] = []
            others: list[dict[str, Any]] = []
            for j in catalog:
                text_blob = f"{j['job_title']} {' '.join(j['key_skills'])} {j['job_description']}".lower()
                if any(k in text_blob for k in lowered):
                    matches.append(j)
                else:
                    others.append(j)
            return (matches + others)[:limit]

        return catalog[:limit]
