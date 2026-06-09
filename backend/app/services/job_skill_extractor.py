SKILLS = [
    "python",
    "java",
    "javascript",
    "typescript",
    "react",
    "react native",
    "node.js",
    "fastapi",
    "django",
    "flask",
    "postgresql",
    "mysql",
    "mongodb",
    "docker",
    "kubernetes",
    "aws",
    "git",
    "github",
    "rest api",
    "jwt",
    "rag",
    "faiss",
    "machine learning",
    "ai",
    "llm"
]


def extract_job_skills(text):

    text = text.lower()

    found_skills = []

    for skill in SKILLS:

        if skill in text:
            found_skills.append(skill)

    return list(set(found_skills))