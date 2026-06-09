def calculate_match(
    resume_skills,
    job_skills
):

    # Convert to lowercase and remove spaces
    resume_skills = set(
        skill.strip().lower()
        for skill in resume_skills
        if skill.strip()
    )

    job_skills = set(
        skill.strip().lower()
        for skill in job_skills
        if skill.strip()
    )

    # Find common skills
    matched_skills = list(
        resume_skills.intersection(job_skills)
    )

    # Find missing skills
    missing_skills = list(
        job_skills - resume_skills
    )

    # Calculate percentage
    if len(job_skills) == 0:
        score = 0
    else:
        score = (
            len(matched_skills)
            /
            len(job_skills)
        ) * 100

    return {
        "score": round(score, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills
    }