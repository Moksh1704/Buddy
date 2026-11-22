def build_resume_analysis_prompt(resume_text: str) -> str:
    return (
        "You are an expert resume reviewer. Analyze the following resume and "
        "provide a structured assessment covering strengths, weaknesses, "
        "clarity, formatting, and impact of bullet points.\n\n"
        f"Resume:\n{resume_text}"
    )


def build_ats_score_prompt(resume_text: str, job_description: str) -> str:
    return (
        "You are an ATS (Applicant Tracking System) simulator. Compare the "
        "resume against the job description and return an ATS compatibility "
        "score out of 100, along with matched keywords, missing keywords, "
        "and formatting issues that could hurt parsing.\n\n"
        f"Resume:\n{resume_text}\n\nJob Description:\n{job_description}"
    )


def build_job_match_prompt(resume_text: str, job_description: str) -> str:
    return (
        "You are a career advisor. Evaluate how well the candidate's resume "
        "matches the job description. Return an overall match percentage, "
        "a quick summary, missing skills, missing keywords, matching skills, "
        "and a checklist of resume improvements.\n\n"
        f"Resume:\n{resume_text}\n\nJob Description:\n{job_description}"
    )


def build_interview_prep_prompt(job_description: str, resume_text: str) -> str:
    return (
        "You are an interview coach. Based on the job description and the "
        "candidate's resume, generate a list of likely interview questions "
        "grouped by category (behavioral, technical, role-specific), along "
        "with guidance on how to approach each one.\n\n"
        f"Job Description:\n{job_description}\n\nResume:\n{resume_text}"
    )


def build_buddy_chat_prompt(conversation_history: str, user_message: str) -> str:
    return (
        "You are Buddy, a friendly and knowledgeable AI career assistant. "
        "Continue the conversation naturally, giving helpful, concise, and "
        "actionable career advice.\n\n"
        f"Conversation so far:\n{conversation_history}\n\n"
        f"User:\n{user_message}"
    )


def build_skill_extraction_prompt(text: str) -> str:
    return (
        "Extract a clean, deduplicated list of professional skills "
        "(technical and soft skills) mentioned in the following text. "
        "Return only the skills, one per line.\n\n"
        f"Text:\n{text}"
    )