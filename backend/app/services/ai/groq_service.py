import json
import logging
from typing import Any, Dict

from groq import Groq

from .base import AIService
from app.config import GROQ_API_KEY, GROQ_MODEL

logger = logging.getLogger(__name__)


class GroqService(AIService):

    def __init__(self):
        self.client = Groq(api_key=GROQ_API_KEY)

    def analyze_resume(self, resume_text: str) -> Dict[str, Any]:

        prompt = self._resume_prompt(resume_text)

        response = self.client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            response_format={"type": "json_object"},
        )

        return json.loads(
            response.choices[0].message.content
        )

    def analyze_job_description(
        self,
        description: str
    ) -> Dict[str, Any]:

        prompt = self._job_prompt(description)

        response = self.client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            response_format={"type": "json_object"},
        )

        return json.loads(
            response.choices[0].message.content
        )

    @staticmethod
    def _resume_prompt(text):

        return f"""
Return ONLY valid JSON.

Schema:

{{
"name":"",
"email":"",
"phone":"",
"summary":"",
"skills":[],
"projects":[],
"experience":[],
"education":[],
"certifications":[]
}}

Resume:

{text}
"""

    @staticmethod
    def _job_prompt(text):

        return f"""
Return ONLY valid JSON.

Schema:

{{
"required_skills":[],
"preferred_skills":[],
"responsibilities":[],
"qualifications":[],
"education_requirements":[],
"experience_requirements":[],
"keywords":[],
"analysis_summary":""
}}

Job Description:

{text}
"""