import type { Job } from "../../types/job";
import { companies } from "../companies/index";
import { SKILLS } from "../skills/index";
import { generateId, daysAgo, daysFromNow } from "./helpers";

/** AI / ML engineering job listings. */
export const aiJobs: Job[] = [
  {
    id: generateId("ai", 1),
    company: companies.adobe.name,
    companyLogo: companies.adobe.logo,
    title: "AI Engineer",
    location: {
      city: "Hyderabad",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 15,
      maxSalary: 24,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Full Time",
    description: `${companies.adobe.name} is looking for a AI Engineer to join our engineering team in Hyderabad. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build and fine-tune machine learning models for production use cases",
      "Design data pipelines to support model training and evaluation",
      "Collaborate with data scientists to productionize research models",
      "Monitor model performance and retrain as data drifts",
      "Optimize inference latency for real-time applications",
      "Document model architecture and experiment results"
    ],
    requirements: [
      "Strong foundation in machine learning fundamentals and statistics",
      "Hands-on experience with deep learning frameworks",
      "Experience deploying ML models to production environments",
      "Proficiency in Python and common data science libraries",
      "Understanding of model evaluation and validation techniques"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.PYTORCH,
      SKILLS.TENSORFLOW,
      SKILLS.NUMPY,
      SKILLS.PANDAS,
      SKILLS.SQL
    ],
    postedAt: daysAgo(18),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.adobe.website}/jobs/${generateId("ai", 1)}`,
    buddyInsight: {
      summary: "Your ML coursework stands out — emphasize it in your application.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.PYTORCH,
        SKILLS.TENSORFLOW
      ],
      gaps: [
        SKILLS.NUMPY,
        SKILLS.PANDAS
      ],
    },
    matchScore: 79,
    isSaved: false,
  },
  {
    id: generateId("ai", 2),
    company: companies.nvidia.name,
    companyLogo: companies.nvidia.logo,
    title: "Machine Learning Engineer",
    location: {
      city: "Bangalore",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 22,
      maxSalary: 34,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.nvidia.name} is looking for a Machine Learning Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Develop and deploy ML models at scale across the platform",
      "Build reusable ML pipelines for training, evaluation, and deployment",
      "Collaborate with research teams to translate prototypes into production systems",
      "Profile and optimize model performance on GPU infrastructure",
      "Set up monitoring and alerting for model drift and data quality",
      "Conduct A/B tests to validate model improvements",
      "Maintain feature stores and training datasets"
    ],
    requirements: [
      "Experience training and deploying ML models at scale",
      "Strong understanding of ML algorithms and model evaluation",
      "Proficiency with PyTorch or TensorFlow",
      "Experience with distributed training and GPU infrastructure",
      "Familiarity with MLOps practices and tooling",
      "Solid software engineering fundamentals"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.PYTORCH,
      SKILLS.TENSORFLOW,
      SKILLS.NUMPY,
      SKILLS.LINUX,
      SKILLS.SQL
    ],
    postedAt: daysAgo(20),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.nvidia.website}/jobs/${generateId("ai", 2)}`,
    buddyInsight: {
      summary: "Strong PyTorch and GPU workload alignment for this role.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.PYTORCH,
        SKILLS.TENSORFLOW
      ],
      gaps: [
        SKILLS.NUMPY,
        SKILLS.LINUX
      ],
    },
    matchScore: 94,
    isSaved: true,
  },
  {
    id: generateId("ai", 3),
    company: companies.uber.name,
    companyLogo: companies.uber.logo,
    title: "Generative AI Engineer",
    location: {
      city: "Remote",
      workMode: "Remote",
    },
    salary: {
      minSalary: 24,
      maxSalary: 36,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.uber.name} is looking for a Generative AI Engineer to join our engineering team in a remote-first setup. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build generative AI features using LLMs and vector databases",
      "Design and maintain RAG pipelines for internal and customer-facing products",
      "Fine-tune open-source models for specific business use cases",
      "Collaborate with product teams to prototype new AI-driven experiences",
      "Optimize token usage and latency for LLM-powered services",
      "Evaluate model outputs against quality and safety benchmarks"
    ],
    requirements: [
      "Practical experience building generative AI applications",
      "Familiarity with RAG architectures and vector search",
      "Strong Python skills and experience with ML frameworks",
      "Understanding of LLM fine-tuning and evaluation techniques",
      "Ability to translate ambiguous requirements into working prototypes"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.LANGCHAIN,
      SKILLS.LLMS,
      SKILLS.FAISS,
      SKILLS.RAG,
      SKILLS.AWS
    ],
    postedAt: daysAgo(22),
    applicationDeadline: daysFromNow(30),
    applyUrl: `${companies.uber.website}/jobs/${generateId("ai", 3)}`,
    buddyInsight: {
      summary: "Your RAG and LangChain experience is a strong differentiator here.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.LANGCHAIN,
        SKILLS.LLMS
      ],
      gaps: [
        SKILLS.FAISS,
        SKILLS.RAG
      ],
    },
    matchScore: 97,
    isSaved: true,
  },
  {
    id: generateId("ai", 4),
    company: companies.airbnb.name,
    companyLogo: companies.airbnb.logo,
    title: "LLM Engineer",
    location: {
      city: "Hyderabad",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 26,
      maxSalary: 38,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 3,
      maximumExperience: 5,
    },
    employmentType: "Full Time",
    description: `${companies.airbnb.name} is looking for a LLM Engineer to join our engineering team in Hyderabad. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design and implement retrieval-augmented generation (RAG) pipelines",
      "Fine-tune and evaluate large language models for domain-specific tasks",
      "Build vector search infrastructure for semantic retrieval",
      "Optimize prompt design and context handling for production LLM apps",
      "Collaborate with product teams to define LLM-powered features",
      "Monitor model outputs for quality, safety, and cost",
      "Research and benchmark new LLM techniques and frameworks"
    ],
    requirements: [
      "Hands-on experience building applications with LLMs",
      "Familiarity with vector databases and embedding models",
      "Strong Python skills and experience with LLM frameworks",
      "Understanding of prompt engineering and context management",
      "Experience evaluating LLM outputs for quality and safety"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.LLMS,
      SKILLS.LANGCHAIN,
      SKILLS.RAG,
      SKILLS.PYTORCH,
      SKILLS.GCP
    ],
    postedAt: daysAgo(24),
    applicationDeadline: daysFromNow(33),
    applyUrl: `${companies.airbnb.website}/jobs/${generateId("ai", 4)}`,
    buddyInsight: {
      summary: "This role rewards LLM fine-tuning experience — worth emphasizing.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.LLMS,
        SKILLS.LANGCHAIN
      ],
      gaps: [
        SKILLS.RAG,
        SKILLS.PYTORCH
      ],
    },
    matchScore: 83,
    isSaved: false,
  },
  {
    id: generateId("ai", 5),
    company: companies.zoho.name,
    companyLogo: companies.zoho.logo,
    title: "AI Engineer",
    location: {
      city: "Chennai",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 18,
      maxSalary: 28,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 3,
      maximumExperience: 5,
    },
    employmentType: "Contract",
    description: `${companies.zoho.name} is looking for a AI Engineer to join our engineering team in Chennai. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build and fine-tune machine learning models for production use cases",
      "Design data pipelines to support model training and evaluation",
      "Collaborate with data scientists to productionize research models",
      "Monitor model performance and retrain as data drifts",
      "Optimize inference latency for real-time applications",
      "Document model architecture and experiment results"
    ],
    requirements: [
      "Strong foundation in machine learning fundamentals and statistics",
      "Hands-on experience with deep learning frameworks",
      "Experience deploying ML models to production environments",
      "Proficiency in Python and common data science libraries",
      "Understanding of model evaluation and validation techniques"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.TENSORFLOW,
      SKILLS.NUMPY,
      SKILLS.PANDAS,
      SKILLS.SQL,
      SKILLS.GCP
    ],
    postedAt: daysAgo(26),
    applicationDeadline: daysFromNow(21),
    applyUrl: `${companies.zoho.website}/jobs/${generateId("ai", 5)}`,
    buddyInsight: {
      summary: "A stretch role — highlight any production ML deployment work.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.TENSORFLOW,
        SKILLS.NUMPY
      ],
      gaps: [
        SKILLS.PANDAS,
        SKILLS.SQL
      ],
    },
    matchScore: 71,
    isSaved: false,
  },
  {
    id: generateId("ai", 6),
    company: companies.salesforce.name,
    companyLogo: companies.salesforce.logo,
    title: "Machine Learning Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 20,
      maxSalary: 30,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.salesforce.name} is looking for a Machine Learning Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Develop and deploy ML models at scale across the platform",
      "Build reusable ML pipelines for training, evaluation, and deployment",
      "Collaborate with research teams to translate prototypes into production systems",
      "Profile and optimize model performance on GPU infrastructure",
      "Set up monitoring and alerting for model drift and data quality",
      "Conduct A/B tests to validate model improvements",
      "Maintain feature stores and training datasets"
    ],
    requirements: [
      "Experience training and deploying ML models at scale",
      "Strong understanding of ML algorithms and model evaluation",
      "Proficiency with PyTorch or TensorFlow",
      "Experience with distributed training and GPU infrastructure",
      "Familiarity with MLOps practices and tooling",
      "Solid software engineering fundamentals"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.PYTORCH,
      SKILLS.PANDAS,
      SKILLS.AWS,
      SKILLS.SQL,
      SKILLS.GIT
    ],
    postedAt: daysAgo(28),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.salesforce.website}/jobs/${generateId("ai", 6)}`,
    buddyInsight: {
      summary: "Good alignment — your model deployment experience is relevant.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.PYTORCH,
        SKILLS.PANDAS
      ],
      gaps: [
        SKILLS.AWS,
        SKILLS.SQL
      ],
    },
    matchScore: 87,
    isSaved: false,
  },
];