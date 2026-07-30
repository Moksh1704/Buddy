from abc import ABC, abstractmethod


class AIService(ABC):

    @abstractmethod
    def analyze_job_description(self, description: str):
        pass

    @abstractmethod
    def analyze_resume(self, resume_text: str):
        pass