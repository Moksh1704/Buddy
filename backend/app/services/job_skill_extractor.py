import re

SKILLS = [

    # Programming Languages
    "python",
    "java",
    "javascript",
    "typescript",
    "c++",
    "c",

    # Frontend
    "html",
    "css",
    "react",
    "react native",
    "next.js",

    # Backend
    "node.js",
    "express",
    "fastapi",
    "django",
    "flask",
    "spring",
    "spring boot",

    # Databases
    "mysql",
    "postgresql",
    "mongodb",
    "redis",
    "sql",

    # Cloud
    "aws",
    "azure",
    "gcp",

    # DevOps
    "docker",
    "kubernetes",
    "jenkins",
    "github actions",

    # Version Control
    "git",
    "github",

    # APIs
    "rest api",
    "graphql",
    "jwt",
    "microservices",

    # Java Ecosystem
    "hibernate",
    "jpa",

    # AI / ML
    "machine learning",
    "deep learning",
    "tensorflow",
    "pytorch",
    "rag",
    "faiss",
    "llm",
    "ai",

    # Data Analytics
    "pandas",
    "numpy",
    "power bi",
    "tableau",
    "excel",
    "data analysis",

    # Messaging
    "kafka",
    "rabbitmq"
]


def extract_job_skills(text):

    if not text:
        return []

    text = text.lower()

    found_skills = []

    for skill in SKILLS:

        pattern = r"\b" + re.escape(skill.lower()) + r"\b"

        if re.search(pattern, text):
            found_skills.append(skill)

    return list(set(found_skills))