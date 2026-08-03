/**
 * Central skill catalog.
 *
 * A single source of truth for skill labels so job listings, filters,
 * resume parsing, job match scoring, and analytics all reference the
 * same strings instead of re-typing them. Add new skills here first,
 * then reference them by key everywhere else.
 */

export const SKILLS = {
  // Programming Languages
  PYTHON: "Python",
  JAVA: "Java",
  TYPESCRIPT: "TypeScript",
  CPP: "C++",
  KOTLIN: "Kotlin",

  // Backend
  FASTAPI: "FastAPI",
  DJANGO: "Django",
  NODE_JS: "Node.js",
  REST_APIS: "REST APIs",
  GRAPHQL: "GraphQL",
  GRPC: "gRPC",

  // Frontend
  REACT: "React",

  // AI / ML
  TENSORFLOW: "TensorFlow",
  PYTORCH: "PyTorch",
  NUMPY: "NumPy",
  PANDAS: "Pandas",
  LANGCHAIN: "LangChain",
  FAISS: "FAISS",
  RAG: "RAG",
  LLMS: "LLMs",

  // Cloud
  AWS: "AWS",
  AZURE: "Azure",
  GCP: "GCP",

  // Databases
  POSTGRESQL: "PostgreSQL",
  MYSQL: "MySQL",
  MONGODB: "MongoDB",
  REDIS: "Redis",
  SQL: "SQL",

  // DevOps
  DOCKER: "Docker",
  KUBERNETES: "Kubernetes",
  CI_CD: "CI/CD",
  LINUX: "Linux",
  TERRAFORM: "Terraform",
  GIT: "Git",

  // Data Engineering
  KAFKA: "Kafka",
  SPARK: "Spark",
  AIRFLOW: "Airflow",

  // Systems
  DISTRIBUTED_SYSTEMS: "Distributed Systems",
} as const;

export type SkillKey = keyof typeof SKILLS;
export type SkillName = (typeof SKILLS)[SkillKey];

export type SkillCategory =
  | "Programming Languages"
  | "Backend"
  | "Frontend"
  | "AI / ML"
  | "Cloud"
  | "Databases"
  | "DevOps"
  | "Data Engineering"
  | "Systems";

export const SKILL_CATEGORIES: Record<SkillCategory, SkillName[]> = {
  "Programming Languages": [
    SKILLS.PYTHON,
    SKILLS.JAVA,
    SKILLS.TYPESCRIPT,
    SKILLS.CPP,
    SKILLS.KOTLIN,
  ],
  Backend: [
    SKILLS.FASTAPI,
    SKILLS.DJANGO,
    SKILLS.NODE_JS,
    SKILLS.REST_APIS,
    SKILLS.GRAPHQL,
    SKILLS.GRPC,
  ],
  Frontend: [SKILLS.REACT, SKILLS.TYPESCRIPT],
  "AI / ML": [
    SKILLS.TENSORFLOW,
    SKILLS.PYTORCH,
    SKILLS.NUMPY,
    SKILLS.PANDAS,
    SKILLS.LANGCHAIN,
    SKILLS.FAISS,
    SKILLS.RAG,
    SKILLS.LLMS,
  ],
  Cloud: [SKILLS.AWS, SKILLS.AZURE, SKILLS.GCP],
  Databases: [
    SKILLS.POSTGRESQL,
    SKILLS.MYSQL,
    SKILLS.MONGODB,
    SKILLS.REDIS,
    SKILLS.SQL,
  ],
  DevOps: [
    SKILLS.DOCKER,
    SKILLS.KUBERNETES,
    SKILLS.CI_CD,
    SKILLS.LINUX,
    SKILLS.TERRAFORM,
    SKILLS.GIT,
  ],
  "Data Engineering": [SKILLS.KAFKA, SKILLS.SPARK, SKILLS.AIRFLOW, SKILLS.SQL],
  Systems: [SKILLS.DISTRIBUTED_SYSTEMS],
};

/** Flat, de-duplicated list of every skill — useful for filter dropdowns. */
export const ALL_SKILLS: SkillName[] = Array.from(
  new Set(Object.values(SKILL_CATEGORIES).flat()),
);