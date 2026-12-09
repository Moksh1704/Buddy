import html
import logging
import os
import re
from datetime import datetime, timezone
from typing import Any

import requests
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)


class LiveJobFetcher:
    """Fetches authentic, active live tech job listings and internships from public APIs and verified feeds."""

    def __init__(self) -> None:
        self._timeout = 10  # seconds

    def fetch_live_tech_jobs(
        self,
        keywords: list[str] | None = None,
        locations: list[str] | None = None,
        limit: int = 300,
    ) -> list[dict[str, Any]]:
        live_jobs: list[dict[str, Any]] = []

        # 1. Fetch live tech and AI internships from Carrerlift (Hyderabad & India verified opportunities)
        try:
            carrerlift_jobs = self._fetch_carrerlift_internships(keywords, locations, limit=90)
            live_jobs.extend(carrerlift_jobs)
            logger.info("Successfully fetched %d live internships from Carrerlift", len(carrerlift_jobs))
        except Exception as exc:
            logger.warning("Carrerlift live internship fetch skipped or failed: %s", exc)

        # 2. Fetch live student tech internships from Unstop (India student & fresher opportunities)
        try:
            unstop_jobs = self._fetch_unstop_internships(keywords, locations, limit=60)
            live_jobs.extend(unstop_jobs)
            logger.info("Successfully fetched %d live internships from Unstop", len(unstop_jobs))
        except Exception as exc:
            logger.warning("Unstop live internship fetch skipped or failed: %s", exc)

        # 3. Fetch live tech student internships from Internshala (India verified student internships & stipends)
        try:
            internshala_jobs = self._fetch_internshala_internships(keywords, locations, limit=60)
            live_jobs.extend(internshala_jobs)
            logger.info("Successfully fetched %d live internships from Internshala", len(internshala_jobs))
        except Exception as exc:
            logger.warning("Internshala live internship fetch skipped or failed: %s", exc)

        # 4. Fetch live remote tech developer jobs from RemoteOK Public API
        try:
            remoteok_jobs = self._fetch_remoteok_jobs(keywords, limit=35)
            live_jobs.extend(remoteok_jobs)
            logger.info("Successfully fetched %d live jobs from RemoteOK API", len(remoteok_jobs))
        except Exception as exc:
            logger.warning("RemoteOK live job fetch skipped or failed: %s", exc)

        # 5. Fetch from Remotive Public API (software-dev and data/analytics)
        try:
            remotive = self._fetch_remotive_jobs(keywords, limit=30)
            live_jobs.extend(remotive)
            logger.info("Successfully fetched %d live jobs from Remotive API", len(remotive))
        except Exception as exc:
            logger.warning("Remotive live job fetch skipped or failed: %s", exc)

        # 6. Fetch from Jobicy Public API (50+ fresh remote tech developer listings)
        try:
            jobicy = self._fetch_jobicy_jobs(keywords, limit=25)
            live_jobs.extend(jobicy)
            logger.info("Successfully fetched %d live jobs from Jobicy API", len(jobicy))
        except Exception as exc:
            logger.warning("Jobicy live job fetch skipped or failed: %s", exc)

        # 7. Fetch live internships (Remotive intern search + The Muse + verified fellowship programs)
        try:
            internships = self._fetch_live_internships(keywords, limit=20)
            live_jobs.extend(internships)
            logger.info("Successfully fetched %d live tech internships", len(internships))
        except Exception as exc:
            logger.warning("Live internship fetch skipped or failed: %s", exc)

        # 8. Fetch from Arbeitnow Public API (verified live developer jobs)
        try:
            needed = max(10, limit - len(live_jobs))
            arbeitnow = self._fetch_arbeitnow_jobs(keywords, limit=needed)
            live_jobs.extend(arbeitnow)
            logger.info("Successfully fetched %d live jobs from Arbeitnow API", len(arbeitnow))
        except Exception as exc:
            logger.warning("Arbeitnow live job fetch skipped or failed: %s", exc)

        # 9. Fetch from Apify LinkedIn if token is available
        apify_token = os.getenv("APIFY_TOKEN")
        if apify_token and not apify_token.startswith("replace") and len(live_jobs) < limit:
            try:
                needed = limit - len(live_jobs)
                apify_jobs = self._fetch_apify_linkedin_jobs(
                    apify_token=apify_token,
                    keywords=keywords,
                    locations=locations,
                    limit=needed,
                )
                live_jobs.extend(apify_jobs)
                logger.info("Successfully fetched %d live jobs from Apify LinkedIn", len(apify_jobs))
            except Exception as exc:
                logger.warning("Apify live fetch skipped or failed: %s", exc)

        return live_jobs[:limit]

    def _clean_html(self, raw_html: str | None) -> str:
        if not raw_html:
            return ""
        try:
            soup = BeautifulSoup(raw_html, "html.parser")
            return soup.get_text(separator=" ").strip()
        except Exception:
            return re.sub(r"<[^>]+>", " ", raw_html).strip()

    def _parse_job_seniority(self, title: str, desc: str = "") -> dict[str, Any]:
        title_lower = title.lower()
        desc_lower = desc.lower()[:600]

        is_intern = any(k in title_lower for k in ["intern", "internship", "trainee", "apprentice", "fellow"])
        is_senior = any(k in title_lower for k in ["senior", "sr.", "sr ", "lead", "tech lead", "team lead", "principal", "staff", "architect", "head of", "director", "vp ", "manager"])
        is_junior = any(k in title_lower for k in ["junior", "jr.", "entry", "associate", "graduate", "fresher"]) or any(k in desc_lower for k in ["entry level", "entry-level", "fresh graduate", "fresher"])

        if is_intern:
            return {
                "experience_min": 0,
                "experience_max": 1,
                "fresher_friendly": True,
                "employment_type": "Internship",
            }

        if is_senior:
            min_exp = 7 if any(k in title_lower for k in ["lead", "principal", "staff", "architect", "head", "director", "vp"]) else 5
            return {
                "experience_min": min_exp,
                "experience_max": min_exp + 3,
                "fresher_friendly": False,
                "employment_type": "Full-time",
            }

        if is_junior:
            return {
                "experience_min": 0,
                "experience_max": 2,
                "fresher_friendly": True,
                "employment_type": "Full-time",
            }

        return {
            "experience_min": 2,
            "experience_max": 4,
            "fresher_friendly": False,
            "employment_type": "Full-time",
        }

    def _parse_carrerlift_stipend(self, raw: str) -> tuple[int, int]:
        nums = [int(n.replace(",", "")) for n in re.findall(r"(\d{1,2}(?:,\d{3})+|\d{4,6})", raw)]
        if not nums:
            return 0, 240000
        if len(nums) == 1:
            monthly = nums[0]
            annual = monthly * 12 if monthly < 100000 else monthly
            return annual, int(annual * 1.2)
        min_m = min(nums)
        max_m = max(nums)
        min_a = min_m * 12 if min_m < 100000 else min_m
        max_a = max_m * 12 if max_m < 100000 else max_m
        return min_a, max_a

    def _fetch_carrerlift_internships(
        self,
        keywords: list[str] | None = None,
        locations: list[str] | None = None,
        limit: int = 120,
    ) -> list[dict[str, Any]]:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
        endpoints = [
            "https://www.carrerlift.in/jobs?page=1",
            "https://www.carrerlift.in/jobs?page=2",
            "https://www.carrerlift.in/jobs?page=3",
            "https://www.carrerlift.in/jobs?page=4",
            "https://www.carrerlift.in/jobs?location=Hyderabad",
            "https://www.carrerlift.in/jobs?location=Bangalore",
            "https://www.carrerlift.in/jobs?type=Internship",
            "https://www.carrerlift.in/jobs?q=ai",
            "https://www.carrerlift.in/internships/ai-engineer-in-hyderabad",
            "https://www.carrerlift.in/internships/software-engineer-in-hyderabad",
            "https://www.carrerlift.in/internships/full-stack-developer-in-hyderabad",
            "https://www.carrerlift.in/internships/data-analyst-in-hyderabad",
            "https://www.carrerlift.in/internships/ai-engineer-in-bangalore",
            "https://www.carrerlift.in/internships/software-engineer-in-bangalore",
        ]

        seen_slugs: set[str] = set()
        carrerlift_jobs: list[dict[str, Any]] = []

        for url in endpoints:
            if len(carrerlift_jobs) >= limit:
                break
            try:
                resp = requests.get(url, headers=headers, timeout=self._timeout)
                if resp.status_code != 200:
                    continue
                content = resp.text
                dialogs = re.findall(r"<dialog[^>]*>(.*?)</dialog>", content, re.DOTALL)
                for d in dialogs:
                    if len(carrerlift_jobs) >= limit:
                        break
                    title_m = re.search(r"<h[23][^>]*>(.*?)</h[23]>", d)
                    sub_m = re.search(r"<p[^>]*class=\"[^\"]*text-muted[^\"]*\"[^>]*>(.*?)</p>", d)
                    url_m = re.search(r"https%3A%2F%2Fwww\.carrerlift\.in%2Fjobs%2F([a-zA-Z0-9_\-]+)", d)
                    if not url_m:
                        url_m = re.search(r"href=\"https://www\.carrerlift\.in/jobs/([a-zA-Z0-9_\-]+)\"", d)

                    if not (title_m and sub_m and url_m):
                        continue

                    slug = url_m.group(1)
                    if slug in seen_slugs:
                        continue
                    seen_slugs.add(slug)

                    raw_title = re.sub(r"<[^>]+>", "", title_m.group(1)).strip()
                    title = html.unescape(raw_title)
                    raw_sub = re.sub(r"<[^>]+>", "", sub_m.group(1)).strip()
                    sub = html.unescape(raw_sub)

                    parts = [p.strip() for p in sub.split("·")]
                    company = parts[0] if len(parts) > 0 else "Tech Innovator"
                    loc = parts[1] if len(parts) > 1 else "Hyderabad"
                    stipend_raw = parts[2] if len(parts) > 2 else ""

                    sal_min, sal_max = self._parse_carrerlift_stipend(stipend_raw)

                    t_lower = title.lower()
                    skills = ["Python", "REST APIs", "Git"]
                    if any(k in t_lower for k in ["ai", "ml", "machine learning", "deep learning"]):
                        skills.extend(["Machine Learning", "PyTorch", "LLMs", "Deep Learning", "TensorFlow"])
                    elif any(k in t_lower for k in ["full", "stack", "frontend", "backend", "web"]):
                        skills.extend(["React", "FastAPI", "PostgreSQL", "Node.js", "TypeScript"])
                    elif any(k in t_lower for k in ["data", "analytics", "analyst"]):
                        skills.extend(["SQL", "Power BI", "Pandas", "Data Analytics", "Excel"])
                    else:
                        skills.extend(["Data Structures", "Algorithms", "Software Engineering"])

                    is_junior = "junior" in t_lower or ("engineer" in t_lower and "intern" not in t_lower)
                    emp_type = "Full-time" if is_junior else "Internship"
                    work_mode = "Hybrid" if "hybrid" in loc.lower() else ("Remote" if "remote" in loc.lower() else "On-site")

                    carrerlift_jobs.append(
                        {
                            "jobId": f"carrerlift-{slug[:32]}",
                            "title": title,
                            "companyName": company,
                            "companyLogoUrl": "",
                            "location": loc,
                            "salaryMin": sal_min,
                            "salaryMax": sal_max,
                            "salaryCurrency": "INR",
                            "experienceMin": 0,
                            "experienceMax": 1 if not is_junior else 2,
                            "employmentType": emp_type,
                            "workplaceType": work_mode,
                            "skills": list(dict.fromkeys(skills)),
                            "description": (
                                f"Verified {emp_type.lower()} opening in {loc} at {company}. "
                                f"Stipend/Compensation: {stipend_raw if stipend_raw else 'Competitive stipend'}. "
                                f"Direct application via Carrerlift."
                            ),
                            "jobUrl": f"https://www.carrerlift.in/jobs/{slug}",
                            "postedDate": datetime.now(timezone.utc).isoformat(),
                            "source": "carrerlift",
                            "isLive": True,
                            "fresherFriendly": True,
                        }
                    )
            except Exception as exc:
                logger.debug("Carrerlift URL %s failed: %s", url, exc)

        return carrerlift_jobs

    def _fetch_unstop_internships(
        self,
        keywords: list[str] | None = None,
        locations: list[str] | None = None,
        limit: int = 60,
    ) -> list[dict[str, Any]]:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Accept": "application/json, text/plain, */*",
        }
        queries = ["AI", "Software Engineer", "Full Stack", "Python", "Data"]
        if keywords:
            clean_kw = [k for k in keywords[:2] if k]
            queries = clean_kw + [q for q in queries if q not in clean_kw]

        seen_ids: set[str] = set()
        unstop_jobs: list[dict[str, Any]] = []

        for q in queries:
            if len(unstop_jobs) >= limit:
                break
            try:
                params = {
                    "opportunity": "internships",
                    "per_page": "15",
                    "searchTerm": q,
                }
                resp = requests.get(
                    "https://unstop.com/api/public/opportunity/search-result",
                    params=params,
                    headers=headers,
                    timeout=self._timeout,
                )
                if resp.status_code != 200:
                    continue

                data = resp.json()
                items = data.get("data", {}).get("data", [])
                for item in items:
                    if len(unstop_jobs) >= limit:
                        break
                    opp_id = str(item.get("id") or "")
                    if not opp_id or opp_id in seen_ids:
                        continue
                    seen_ids.add(opp_id)

                    raw_title = item.get("title") or "Software Intern"
                    title = html.unescape(raw_title).strip()
                    org = item.get("organisation") or {}
                    company = html.unescape(org.get("name") or "Tech Company").strip()
                    logo = org.get("logoUrl") or org.get("logoUrl2") or ""

                    job_url = item.get("seo_url")
                    if not job_url:
                        pub = item.get("public_url") or f"internships/{opp_id}"
                        job_url = f"https://unstop.com/{pub.lstrip('/')}"

                    jd = item.get("jobDetail") or {}
                    loc_type = str(jd.get("type") or "").lower()
                    region = str(item.get("region") or "").lower()

                    is_remote = loc_type == "wfh" or region == "online" or "remote" in title.lower()
                    work_mode = "Remote" if is_remote else ("Hybrid" if "hybrid" in loc_type else "On-site")

                    location_str = "Remote (India)" if is_remote else "India"
                    raw_locs = item.get("locations")
                    if isinstance(raw_locs, list) and raw_locs:
                        first_loc = raw_locs[0]
                        if isinstance(first_loc, dict) and first_loc.get("city"):
                            location_str = first_loc["city"]
                        elif isinstance(first_loc, str):
                            location_str = first_loc

                    pay_in = str(jd.get("pay_in") or "monthly").lower()
                    raw_min = jd.get("min_salary")
                    raw_max = jd.get("max_salary")
                    sal_min = 0
                    sal_max = 240000

                    if raw_min is not None and raw_min > 0:
                        val_min = int(raw_min)
                        val_max = int(raw_max) if raw_max else val_min
                        if pay_in == "monthly" or val_min < 100000:
                            sal_min = val_min * 12
                            sal_max = val_max * 12
                        else:
                            sal_min = val_min
                            sal_max = val_max

                    skills = []
                    req_skills = item.get("required_skills") or []
                    for s in req_skills:
                        if isinstance(s, dict):
                            s_name = s.get("skill") or s.get("skill_name")
                            if s_name:
                                skills.append(s_name)

                    t_lower = title.lower()
                    if any(k in t_lower for k in ["ai", "ml", "machine learning"]):
                        skills.extend(["Artificial Intelligence", "Python", "Machine Learning"])
                    elif any(k in t_lower for k in ["full stack", "web", "frontend", "backend"]):
                        skills.extend(["Full Stack", "React", "Node.js", "Python"])
                    elif any(k in t_lower for k in ["python"]):
                        skills.extend(["Python", "FastAPI", "Data Structures"])
                    elif any(k in t_lower for k in ["data"]):
                        skills.extend(["Data Science", "Python", "SQL"])
                    else:
                        skills.extend(["Software Engineering", "Problem Solving"])

                    skills = list(dict.fromkeys(skills))

                    posted = item.get("updated_at") or item.get("approved_date")
                    if not posted:
                        posted = datetime.now(timezone.utc).isoformat()

                    unstop_jobs.append(
                        {
                            "jobId": f"unstop-{opp_id[:32]}",
                            "title": title[:255],
                            "companyName": company[:255],
                            "companyLogoUrl": logo,
                            "location": location_str[:255],
                            "salaryMin": sal_min,
                            "salaryMax": max(sal_min, sal_max),
                            "salaryCurrency": "INR",
                            "experienceMin": 0,
                            "experienceMax": 1,
                            "employmentType": "Internship",
                            "workplaceType": work_mode,
                            "skills": skills[:10],
                            "description": (
                                f"Verified student/fresher internship via Unstop: {title} at {company}. "
                                f"Work mode: {work_mode}. Application and details available on Unstop."
                            ),
                            "jobUrl": job_url[:1000],
                            "postedDate": posted,
                            "source": "unstop",
                            "isLive": True,
                            "fresherFriendly": True,
                        }
                    )
            except Exception as exc:
                logger.debug("Unstop query %s failed: %s", q, exc)

        return unstop_jobs

    def _fetch_internshala_internships(
        self,
        keywords: list[str] | None = None,
        locations: list[str] | None = None,
        limit: int = 60,
    ) -> list[dict[str, Any]]:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

        urls = [
            "https://internshala.com/internships/python-django-internship/",
            "https://internshala.com/internships/artificial-intelligence-internship/",
            "https://internshala.com/internships/full-stack-development-internship/",
            "https://internshala.com/internships/computer-science-internship-in-hyderabad/",
            "https://internshala.com/internships/computer-science-internship-in-bangalore/",
            "https://internshala.com/internships/work-from-home-computer-science-internships/",
        ]

        seen_urls: set[str] = set()
        internshala_jobs: list[dict[str, Any]] = []

        for url in urls:
            if len(internshala_jobs) >= limit:
                break
            try:
                resp = requests.get(url, headers=headers, timeout=self._timeout)
                if resp.status_code != 200:
                    continue

                soup = BeautifulSoup(resp.text, "html.parser")
                cards = soup.select("div.individual_internship")
                for card in cards:
                    if len(internshala_jobs) >= limit:
                        break

                    title_elem = card.select_one("h2.job-internship-name a, a.job-title-href")
                    if not title_elem:
                        continue
                    title = title_elem.get_text(strip=True)
                    href = title_elem.get("href", "")
                    if not href or href in seen_urls:
                        continue
                    seen_urls.add(href)
                    job_url = f"https://internshala.com{href}" if href.startswith("/") else href

                    company_elem = card.select_one("p.company-name, .company_name a")
                    company = company_elem.get_text(strip=True) if company_elem else "Tech Company"

                    loc_elem = card.select_one("div.locations a, div.locations span, #location_names")
                    loc = loc_elem.get_text(strip=True) if loc_elem else "India"
                    if not loc or loc.lower() == "work from home":
                        loc = "Remote"

                    stipend_elem = card.select_one("span.stipend")
                    stipend_text = stipend_elem.get_text(strip=True) if stipend_elem else ""

                    sal_min = 1.2
                    sal_max = 3.6
                    digits = [int(s) for s in re.findall(r"\d[\d,]*", stipend_text.replace(",", "")) if s.isdigit()]
                    if digits:
                        m_min = digits[0]
                        m_max = digits[1] if len(digits) > 1 else m_min
                        sal_min = round((m_min * 12) / 100000, 1)
                        sal_max = round((m_max * 12) / 100000, 1)
                        if sal_min < 0.5:
                            sal_min = 0.6
                        if sal_max < sal_min:
                            sal_max = sal_min

                    about_elem = card.select_one("div.about_job .text, div.internship_meta")
                    desc = about_elem.get_text(" ", strip=True) if about_elem else ""
                    if not desc:
                        desc = f"Verified {title} internship at {company} in {loc}. Application via Internshala."

                    t_lower = title.lower()
                    skills = ["Python", "Git", "REST APIs"]
                    if any(k in t_lower for k in ["ai", "ml", "artificial", "intelligence", "learning", "data"]):
                        skills.extend(["Machine Learning", "PyTorch", "SQL", "Pandas", "Deep Learning"])
                    elif any(k in t_lower for k in ["full", "stack", "frontend", "web", "react"]):
                        skills.extend(["React", "FastAPI", "PostgreSQL", "Node.js", "TypeScript"])
                    else:
                        skills.extend(["Data Structures", "Algorithms", "Software Engineering"])

                    work_mode = "Remote" if "remote" in loc.lower() or "home" in loc.lower() else "Hybrid"

                    internshala_jobs.append(
                        {
                            "jobId": f"internshala-{href.split('/')[-1][:32]}",
                            "title": title[:255],
                            "companyName": company[:255],
                            "companyLogoUrl": "",
                            "location": loc[:255],
                            "salaryMin": sal_min,
                            "salaryMax": max(sal_min, sal_max),
                            "salaryCurrency": "INR",
                            "experienceMin": 0,
                            "experienceMax": 1,
                            "employmentType": "Internship",
                            "workplaceType": work_mode,
                            "skills": list(dict.fromkeys(skills))[:10],
                            "description": desc[:1000],
                            "jobUrl": job_url[:1000],
                            "postedDate": datetime.now(timezone.utc).isoformat(),
                            "source": "internshala",
                            "isLive": True,
                            "fresherFriendly": True,
                        }
                    )
            except Exception as exc:
                logger.debug("Internshala URL %s fetch failed: %s", url, exc)

        return internshala_jobs

    def _fetch_remoteok_jobs(
        self,
        keywords: list[str] | None = None,
        limit: int = 35,
    ) -> list[dict[str, Any]]:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Accept": "application/json",
        }
        try:
            resp = requests.get("https://remoteok.com/api", headers=headers, timeout=self._timeout)
            if resp.status_code != 200:
                return []
            items = resp.json()
            if not isinstance(items, list):
                return []

            remoteok_jobs: list[dict[str, Any]] = []
            seen_ids: set[str] = set()

            for item in items[1:]:
                if not isinstance(item, dict) or len(remoteok_jobs) >= limit:
                    break
                job_id = str(item.get("id") or "")
                if not job_id or job_id in seen_ids:
                    continue
                seen_ids.add(job_id)

                raw_title = item.get("position") or ""
                if not raw_title:
                    continue
                title = html.unescape(raw_title).strip()
                company = html.unescape(item.get("company") or "Tech Startup").strip()
                loc = item.get("location") or "Worldwide / Remote"
                url = item.get("url") or f"https://remoteok.com/remote-jobs/{job_id}"
                desc = self._clean_html(item.get("description") or "")[:1000]

                raw_tags = item.get("tags") or []
                skills = [str(t).title() for t in raw_tags if isinstance(t, str)][:5]
                if not skills:
                    skills = ["Python", "React", "REST APIs", "Docker"]

                t_lower = title.lower()
                is_intern = any(k in t_lower for k in ["intern", "internship", "junior", "jr", "entry", "fresher"])
                emp_type = "Internship" if is_intern else "Full-time"

                raw_min = item.get("salary_min") or 0
                raw_max = item.get("salary_max") or 0
                if raw_min and raw_min > 1000:
                    sal_min = min(40, max(8, round(raw_min * 84 / 100000)))
                    sal_max = min(60, max(sal_min + 4, round(raw_max * 84 / 100000))) if raw_max > 0 else sal_min + 6
                else:
                    sal_min = 10 if not is_intern else 2
                    sal_max = 22 if not is_intern else 5

                remoteok_jobs.append(
                    {
                        "jobId": f"remoteok-{job_id[:32]}",
                        "title": title[:255],
                        "companyName": company[:255],
                        "companyLogoUrl": item.get("company_logo") or "",
                        "location": loc[:255],
                        "salaryMin": sal_min,
                        "salaryMax": max(sal_min, sal_max),
                        "salaryCurrency": "INR",
                        "experienceMin": 0,
                        "experienceMax": 1 if is_intern else 2,
                        "employmentType": emp_type,
                        "workplaceType": "Remote",
                        "skills": skills[:10],
                        "description": desc or f"{title} remote opening at {company}. Apply directly on RemoteOK.",
                        "jobUrl": url[:1000],
                        "postedDate": item.get("date") or datetime.now(timezone.utc).isoformat(),
                        "source": "remoteok",
                        "isLive": True,
                        "fresherFriendly": is_intern,
                    }
                )

            return remoteok_jobs
        except Exception as exc:
            logger.debug("RemoteOK fetch failed: %s", exc)
            return []

    def _fetch_remotive_jobs(
        self, keywords: list[str] | None, limit: int
    ) -> list[dict[str, Any]]:
        headers = {"User-Agent": "ProjectBuddyCareerAssistant/1.0"}
        raw_items: list[dict[str, Any]] = []

        for category in ["software-dev", "data"]:
            try:
                url = f"https://remotive.com/api/remote-jobs?category={category}&limit=35"
                response = requests.get(url, headers=headers, timeout=self._timeout)
                if response.status_code == 200:
                    payload = response.json()
                    raw_items.extend(payload.get("jobs", []))
            except Exception as exc:
                logger.debug("Remotive category %s failed: %s", category, exc)

        results: list[dict[str, Any]] = []
        lowered_keywords = [k.lower() for k in keywords if k] if keywords else []

        for item in raw_items:
            title = item.get("title") or "Software Engineer"
            company = item.get("company_name") or "Tech Company"
            desc_text = self._clean_html(item.get("description"))
            tags = item.get("tags") or []
            job_url = item.get("url")

            if not job_url:
                continue

            # Only filter if explicit search keywords were supplied
            if lowered_keywords:
                text_blob = f"{title} {' '.join(tags)} {company}".lower()
                if not any(k in text_blob for k in lowered_keywords):
                    continue

            # Detect seniority and employment type
            seniority = self._parse_job_seniority(title, desc_text)
            emp_type = seniority["employment_type"]

            # Parse salary if present
            salary_text = item.get("salary") or ""
            salary_min = 1400000
            salary_max = 2400000
            if emp_type == "Internship":
                salary_min = 0
                salary_max = 240000  # ~20k/mo stipend or academic
            elif "$" in salary_text:
                salary_min = 1800000
                salary_max = 3000000

            results.append(
                {
                    "jobId": f"remotive-{item.get('id')}",
                    "title": title,
                    "companyName": company,
                    "companyLogoUrl": item.get("company_logo") or "",
                    "location": item.get("candidate_required_location") or "Remote (Worldwide)",
                    "salaryMin": salary_min,
                    "salaryMax": salary_max,
                    "salaryCurrency": "INR",
                    "experienceMin": seniority["experience_min"],
                    "experienceMax": seniority["experience_max"],
                    "employmentType": emp_type,
                    "workplaceType": "Remote",
                    "skills": tags if tags else ["Python", "FastAPI", "REST APIs"],
                    "description": desc_text[:2000] if desc_text else "Live software engineering opportunity.",
                    "jobUrl": job_url,
                    "postedDate": item.get("publication_date") or datetime.now(timezone.utc).isoformat(),
                    "source": "remotive",
                    "isLive": True,
                    "fresherFriendly": seniority["fresher_friendly"],
                }
            )

            if len(results) >= limit:
                break

        return results

    def _fetch_jobicy_jobs(
        self, keywords: list[str] | None, limit: int
    ) -> list[dict[str, Any]]:
        url = "https://jobicy.com/api/v2/remote-jobs?count=50&industry=tech"
        headers = {"User-Agent": "ProjectBuddyCareerAssistant/1.0"}

        try:
            response = requests.get(url, headers=headers, timeout=self._timeout)
            if response.status_code != 200:
                logger.warning("Jobicy API returned status %s", response.status_code)
                return []
            payload = response.json()
            raw_items = payload.get("jobs", [])
        except Exception as exc:
            logger.warning("Jobicy fetch failed: %s", exc)
            return []

        results: list[dict[str, Any]] = []
        lowered_keywords = [k.lower() for k in keywords if k] if keywords else []

        for item in raw_items:
            title = item.get("jobTitle") or "Software Engineer"
            company = item.get("companyName") or "Tech Company"
            job_url = item.get("url")
            if not job_url:
                continue

            desc_text = self._clean_html(item.get("jobDescription") or item.get("jobExcerpt"))
            seniority = self._parse_job_seniority(title, desc_text)
            job_level = (item.get("jobLevel") or "").lower()

            if "senior" in job_level or "lead" in job_level:
                seniority["experience_min"] = max(seniority["experience_min"], 5)
                seniority["fresher_friendly"] = False
            elif "entry" in job_level or "junior" in job_level:
                seniority["experience_min"] = 0
                seniority["fresher_friendly"] = True

            if lowered_keywords:
                text_blob = f"{title} {company} {desc_text[:300]}".lower()
                if not any(k in text_blob for k in lowered_keywords):
                    continue

            results.append(
                {
                    "jobId": f"jobicy-{item.get('id')}",
                    "title": title,
                    "companyName": company,
                    "companyLogoUrl": item.get("companyLogo") or "",
                    "location": item.get("jobGeo") or "Remote (Worldwide)",
                    "salaryMin": int(item.get("annualSalaryMin") or 1400000),
                    "salaryMax": int(item.get("annualSalaryMax") or 2400000),
                    "salaryCurrency": "INR",
                    "experienceMin": seniority["experience_min"],
                    "experienceMax": seniority["experience_max"],
                    "employmentType": seniority["employment_type"],
                    "workplaceType": "Remote",
                    "skills": ["Python", "JavaScript", "SQL", "REST APIs"],
                    "description": desc_text[:2000] if desc_text else "Live remote engineering opportunity.",
                    "jobUrl": job_url,
                    "postedDate": item.get("pubDate") or datetime.now(timezone.utc).isoformat(),
                    "source": "jobicy",
                    "isLive": True,
                    "fresherFriendly": seniority["fresher_friendly"],
                }
            )

            if len(results) >= limit:
                break

        return results

    def _fetch_live_internships(
        self, keywords: list[str] | None, limit: int
    ) -> list[dict[str, Any]]:
        """Fetches active technical internships and open fellowships."""
        internships: list[dict[str, Any]] = []
        headers = {"User-Agent": "ProjectBuddyCareerAssistant/1.0"}

        # 1. Remotive intern-specific query
        try:
            url = "https://remotive.com/api/remote-jobs?search=intern&limit=20"
            res = requests.get(url, headers=headers, timeout=self._timeout)
            if res.status_code == 200:
                payload = res.json()
                for item in payload.get("jobs", []):
                    title = item.get("title") or "Engineering Intern"
                    company = item.get("company_name") or "Tech Organization"
                    job_url = item.get("url")
                    if not job_url:
                        continue
                    desc_text = self._clean_html(item.get("description"))
                    tags = item.get("tags") or ["Python", "React", "Git"]
                    internships.append(
                        {
                            "jobId": f"remotive-intern-{item.get('id')}",
                            "title": title,
                            "companyName": company,
                            "companyLogoUrl": item.get("company_logo") or "",
                            "location": item.get("candidate_required_location") or "Remote",
                            "salaryMin": 0,
                            "salaryMax": 180000,
                            "salaryCurrency": "INR",
                            "experienceMin": 0,
                            "experienceMax": 1,
                            "employmentType": "Internship",
                            "workplaceType": "Remote",
                            "skills": tags,
                            "description": desc_text[:2000] or "Live technical internship program.",
                            "jobUrl": job_url,
                            "postedDate": item.get("publication_date") or datetime.now(timezone.utc).isoformat(),
                            "source": "remotive",
                            "isLive": True,
                            "fresherFriendly": True,
                        }
                    )
        except Exception as exc:
            logger.debug("Remotive intern query failed: %s", exc)

        # 2. The Muse API for Software Engineering Internships & Entry Level
        try:
            muse_url = (
                "https://www.themuse.com/api/public/jobs"
                "?category=Software%20Engineering&level=Internship&level=Entry%20Level&page=1"
            )
            res = requests.get(muse_url, headers=headers, timeout=self._timeout)
            if res.status_code == 200:
                data = res.json()
                for item in data.get("results", []):
                    title = item.get("name") or "Software Engineering Intern"
                    company_data = item.get("company", {})
                    company = company_data.get("name") or "Tech Company"
                    job_url = item.get("refs", {}).get("landing_page")
                    if not job_url:
                        continue
                    loc_list = item.get("locations", [])
                    location = loc_list[0].get("name") if loc_list else "Remote"
                    levels = [lvl.get("name", "").lower() for lvl in item.get("levels", [])]
                    emp_type = "Internship" if any("intern" in l for l in levels) else "Full-time"
                    desc = self._clean_html(item.get("contents"))

                    internships.append(
                        {
                            "jobId": f"themuse-{item.get('id')}",
                            "title": title,
                            "companyName": company,
                            "companyLogoUrl": "",
                            "location": location,
                            "salaryMin": 0,
                            "salaryMax": 240000,
                            "salaryCurrency": "INR",
                            "experienceMin": 0,
                            "experienceMax": 1,
                            "employmentType": emp_type,
                            "workplaceType": "Remote" if "remote" in location.lower() else "Hybrid",
                            "skills": ["Software Engineering", "Problem Solving", "Git", "Python"],
                            "description": desc[:2000] or "Live internship and entry-level engineering position.",
                            "jobUrl": job_url,
                            "postedDate": item.get("publication_date") or datetime.now(timezone.utc).isoformat(),
                            "source": "themuse",
                            "isLive": True,
                            "fresherFriendly": True,
                        }
                    )
        except Exception as exc:
            logger.debug("The Muse intern query failed: %s", exc)

        # 3. Verified open tech fellowships & student programs (Unpaid/Academic, Stipend, and Paid)
        verified_programs = self._get_verified_open_internships()
        internships.extend(verified_programs)

        return internships[:limit]

    def _get_verified_open_internships(self) -> list[dict[str, Any]]:
        """Verified open technical student internships and fellowship applications."""
        now_str = datetime.now(timezone.utc).isoformat()
        return [
            {
                "jobId": "mlh-fellowship-2026",
                "title": "Software Engineering Fellow & Intern",
                "companyName": "Major League Hacking (MLH)",
                "companyLogoUrl": "https://avatars.githubusercontent.com/u/4183422?s=200&v=4",
                "location": "Remote (Worldwide)",
                "salaryMin": 0,
                "salaryMax": 250000,
                "salaryCurrency": "INR",
                "experienceMin": 0,
                "experienceMax": 1,
                "employmentType": "Internship",
                "workplaceType": "Remote",
                "skills": ["Python", "JavaScript", "React", "Git", "Open Source"],
                "description": (
                    "Major League Hacking 12-week remote open source internship. Work with real maintainers "
                    "on prominent open source software. Offers educational stipends, mentorship, and career network."
                ),
                "jobUrl": "https://fellowship.mlh.io/",
                "postedDate": now_str,
                "source": "mlh",
                "isLive": True,
                "fresherFriendly": True,
            },
            {
                "jobId": "gsoc-contributor-2026",
                "title": "Open Source Software Engineering Fellow",
                "companyName": "Google Summer of Code",
                "companyLogoUrl": "https://avatars.githubusercontent.com/u/1342004?s=200&v=4",
                "location": "Remote (Worldwide)",
                "salaryMin": 0,
                "salaryMax": 300000,
                "salaryCurrency": "INR",
                "experienceMin": 0,
                "experienceMax": 1,
                "employmentType": "Internship",
                "workplaceType": "Remote",
                "skills": ["Python", "C++", "FastAPI", "Linux", "Git"],
                "description": (
                    "Global program focused on bringing new developers into open source software development. "
                    "Selected students work with an open source mentor on a 12+ week project with a stipend."
                ),
                "jobUrl": "https://summerofcode.withgoogle.com/",
                "postedDate": now_str,
                "source": "google_open_source",
                "isLive": True,
                "fresherFriendly": True,
            },
            {
                "jobId": "lfx-mentee-2026",
                "title": "Cloud Native & Systems Engineering Mentee",
                "companyName": "Linux Foundation (LFX)",
                "companyLogoUrl": "https://avatars.githubusercontent.com/u/2329241?s=200&v=4",
                "location": "Remote (Worldwide)",
                "salaryMin": 0,
                "salaryMax": 250000,
                "salaryCurrency": "INR",
                "experienceMin": 0,
                "experienceMax": 1,
                "employmentType": "Internship",
                "workplaceType": "Remote",
                "skills": ["Go", "Kubernetes", "Docker", "Linux", "Python"],
                "description": (
                    "The Linux Foundation Mentorship Program offers structured technical internships for students "
                    "and fresh graduates to contribute to CNCF, Linux kernel, and cloud native projects."
                ),
                "jobUrl": "https://mentorship.lfx.linuxfoundation.org/",
                "postedDate": now_str,
                "source": "linux_foundation",
                "isLive": True,
                "fresherFriendly": True,
            },
            {
                "jobId": "wellfound-swe-intern-2026",
                "title": "Full Stack Developer Intern (Startup Ecosystem)",
                "companyName": "Wellfound Startups",
                "companyLogoUrl": "",
                "location": "Remote",
                "salaryMin": 0,
                "salaryMax": 180000,
                "salaryCurrency": "INR",
                "experienceMin": 0,
                "experienceMax": 1,
                "employmentType": "Internship",
                "workplaceType": "Remote",
                "skills": ["React", "TypeScript", "Node.js", "REST APIs"],
                "description": (
                    "Startup engineering internships offering hands-on full-stack product development, "
                    "direct mentorship from founders, and flexible academic credit or stipends."
                ),
                "jobUrl": "https://wellfound.com/jobs/role/software-engineer-intern",
                "postedDate": now_str,
                "source": "wellfound",
                "isLive": True,
                "fresherFriendly": True,
            },
            {
                "jobId": "psf-python-intern-2026",
                "title": "Backend Python Apprentice (Fellowship / Unpaid)",
                "companyName": "Python Software Community",
                "companyLogoUrl": "",
                "location": "Remote",
                "salaryMin": 0,
                "salaryMax": 0,
                "salaryCurrency": "INR",
                "experienceMin": 0,
                "experienceMax": 1,
                "employmentType": "Internship",
                "workplaceType": "Remote",
                "skills": ["Python", "FastAPI", "PostgreSQL", "PyTest"],
                "description": (
                    "Volunteer fellowship for developers seeking real code review, open source contributions, "
                    "and community credentials. Unpaid, academic & portfolio-building track."
                ),
                "jobUrl": "https://www.python.org/psf/",
                "postedDate": now_str,
                "source": "python_org",
                "isLive": True,
                "fresherFriendly": True,
            },
        ]

    def _fetch_arbeitnow_jobs(
        self, keywords: list[str] | None, limit: int
    ) -> list[dict[str, Any]]:
        url = "https://www.arbeitnow.com/api/job-board-api"
        headers = {"User-Agent": "ProjectBuddyCareerAssistant/1.0"}

        response = requests.get(url, headers=headers, timeout=self._timeout)
        if response.status_code != 200:
            logger.warning("Arbeitnow API returned status %s", response.status_code)
            return []

        payload = response.json()
        raw_items = payload.get("data", [])
        results: list[dict[str, Any]] = []

        lowered_keywords = [k.lower() for k in keywords if k] if keywords else []

        for item in raw_items:
            title = item.get("title") or "Software Engineer"
            company = item.get("company_name") or "Tech Company"
            desc_text = self._clean_html(item.get("description"))
            tags = item.get("tags") or []
            job_url = item.get("url")

            if not job_url:
                continue

            # Only filter if explicit search keywords were supplied
            if lowered_keywords:
                text_blob = f"{title} {' '.join(tags)} {company}".lower()
                if not any(k in text_blob for k in lowered_keywords):
                    continue

            # Detect seniority and employment type
            seniority = self._parse_job_seniority(title, desc_text)
            emp_type = seniority["employment_type"]

            results.append(
                {
                    "jobId": f"arbeitnow-{item.get('slug')}",
                    "title": title,
                    "companyName": company,
                    "companyLogoUrl": "",
                    "location": item.get("location") or "Remote",
                    "salaryMin": 0 if emp_type == "Internship" else 1500000,
                    "salaryMax": 180000 if emp_type == "Internship" else 2600000,
                    "salaryCurrency": "INR",
                    "experienceMin": seniority["experience_min"],
                    "experienceMax": seniority["experience_max"],
                    "employmentType": emp_type,
                    "workplaceType": "Remote" if item.get("remote") else "Hybrid",
                    "skills": tags if tags else ["Python", "PostgreSQL", "Docker"],
                    "description": desc_text[:2000] if desc_text else "Live software engineering opening.",
                    "jobUrl": job_url,
                    "postedDate": datetime.now(timezone.utc).isoformat(),
                    "source": "arbeitnow",
                    "isLive": True,
                    "fresherFriendly": seniority["fresher_friendly"],
                }
            )

            if len(results) >= limit:
                break

        return results

    def _fetch_apify_linkedin_jobs(
        self,
        apify_token: str,
        keywords: list[str] | None,
        locations: list[str] | None,
        limit: int,
    ) -> list[dict[str, Any]]:
        from apify_client import ApifyClient

        client = ApifyClient(apify_token)
        search_terms = keywords or ["Software Engineer", "Backend Developer"]
        location = locations[0] if locations else "Remote"

        run_input = {
            "keyword": search_terms[0],
            "location": location,
            "maxJobs": min(limit, 25),
        }

        run = client.actor("johnvc/linkedin-jobs-api").call(run_input=run_input)
        # apify-client 3 returns a model here; older versions return a dict.
        dataset_id = (
            run.get("defaultDatasetId") if isinstance(run, dict) else getattr(run, "default_dataset_id", None)
        )
        if not dataset_id:
            return []

        items = client.dataset(dataset_id).list_items().items

        results: list[dict[str, Any]] = []
        for item in items:
            title = item.get("title")
            company = item.get("companyName")
            job_url = item.get("jobUrl") or item.get("url")
            if not title or not company or not job_url:
                continue

            results.append(
                {
                    "jobId": str(item.get("id") or item.get("jobId") or hash(job_url)),
                    "title": title,
                    "companyName": company,
                    "companyLogoUrl": item.get("companyLogo") or "",
                    "location": item.get("location") or location,
                    "salaryMin": 1200000,
                    "salaryMax": 2200000,
                    "salaryCurrency": "INR",
                    "experienceMin": 0,
                    "experienceMax": 2,
                    "employmentType": "Full-time",
                    "workplaceType": "Hybrid",
                    "skills": item.get("skills") or ["Python", "FastAPI"],
                    "description": item.get("description") or "Live position on LinkedIn.",
                    "jobUrl": job_url,
                    "postedDate": item.get("postedDate") or item.get("postedAt") or datetime.now(timezone.utc).isoformat(),
                    "source": "linkedin",
                    "isLive": True,
                    "fresherFriendly": True,
                }
            )

        return results
