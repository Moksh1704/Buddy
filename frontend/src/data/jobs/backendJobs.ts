import type { Job } from "../../types/job";
import { companies } from "../companies/index";
import { SKILLS } from "../skills/index";
import { generateId, daysAgo, daysFromNow } from "./helpers";

/** Backend engineering job listings. */
export const backendJobs: Job[] = [
  {
    id: generateId("backend", 1),
    company: companies.google.name,
    companyLogo: companies.google.logo,
    title: "Backend Engineer",
    location: {
      city: "Bangalore",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 18,
      maxSalary: 28,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.google.name} is looking for a Backend Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design, build, and maintain scalable backend services and APIs",
      "Optimize database queries and schema design for high-throughput systems",
      "Collaborate with product and frontend teams to define API contracts",
      "Write unit and integration tests to ensure code reliability",
      "Participate in code reviews and uphold engineering best practices",
      "Debug and resolve production issues with minimal downtime",
      "Contribute to system design discussions for new features"
    ],
    requirements: [
      "Strong understanding of data structures and algorithms",
      "Experience building and scaling backend services in production",
      "Solid grasp of relational and NoSQL databases",
      "Familiarity with containerization and orchestration tools",
      "Good understanding of system design principles",
      "Strong debugging and problem-solving skills"
    ],
    preferredSkills: [
      SKILLS.JAVA,
      SKILLS.KUBERNETES,
      SKILLS.GRPC,
      SKILLS.SQL,
      SKILLS.DISTRIBUTED_SYSTEMS,
      SKILLS.GCP,
      SKILLS.KAFKA
    ],
    postedAt: daysAgo(4),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.google.website}/jobs/${generateId("backend", 1)}`,
    buddyInsight: {
      summary: "Excellent fit based on your backend profile.",
      strengths: [
        SKILLS.JAVA,
        SKILLS.KUBERNETES,
        SKILLS.GRPC
      ],
      gaps: [
        SKILLS.SQL,
        SKILLS.DISTRIBUTED_SYSTEMS
      ],
    },
    matchScore: 96,
    isSaved: true,
  },
  {
    id: generateId("backend", 2),
    company: companies.atlassian.name,
    companyLogo: companies.atlassian.logo,
    title: "Platform Engineer",
    location: {
      city: "Pune",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 20,
      maxSalary: 32,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 3,
      maximumExperience: 5,
    },
    employmentType: "Full Time",
    description: `${companies.atlassian.name} is looking for a Platform Engineer to join our engineering team in Pune. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build and maintain internal developer platforms and tooling",
      "Manage container orchestration and cluster infrastructure",
      "Automate infrastructure provisioning using Infrastructure as Code",
      "Improve CI/CD pipelines for faster, safer deployments",
      "Monitor system reliability and drive incident response",
      "Collaborate with engineering teams to improve developer experience",
      "Enforce security and compliance best practices across infrastructure"
    ],
    requirements: [
      "Strong experience with container orchestration",
      "Proficiency with Infrastructure as Code tools",
      "Experience with major cloud providers",
      "Solid understanding of Linux systems and networking",
      "Experience building and maintaining CI/CD pipelines",
      "Strong troubleshooting skills under production pressure"
    ],
    preferredSkills: [
      SKILLS.KUBERNETES,
      SKILLS.DOCKER,
      SKILLS.AWS,
      SKILLS.TERRAFORM,
      SKILLS.CI_CD,
      SKILLS.LINUX,
      SKILLS.PYTHON
    ],
    postedAt: daysAgo(6),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.atlassian.website}/jobs/${generateId("backend", 2)}`,
    buddyInsight: {
      summary: "Consider adding Terraform depth to strengthen this application.",
      strengths: [
        SKILLS.KUBERNETES,
        SKILLS.DOCKER,
        SKILLS.AWS
      ],
      gaps: [
        SKILLS.TERRAFORM,
        SKILLS.CI_CD
      ],
    },
    matchScore: 81,
    isSaved: false,
  },
  {
    id: generateId("backend", 3),
    company: companies.oracle.name,
    companyLogo: companies.oracle.logo,
    title: "Backend Engineer",
    location: {
      city: "Chennai",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 16,
      maxSalary: 24,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 3,
      maximumExperience: 5,
    },
    employmentType: "Full Time",
    description: `${companies.oracle.name} is looking for a Backend Engineer to join our engineering team in Chennai. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design, build, and maintain scalable backend services and APIs",
      "Optimize database queries and schema design for high-throughput systems",
      "Collaborate with product and frontend teams to define API contracts",
      "Write unit and integration tests to ensure code reliability",
      "Participate in code reviews and uphold engineering best practices",
      "Debug and resolve production issues with minimal downtime",
      "Contribute to system design discussions for new features"
    ],
    requirements: [
      "Strong understanding of data structures and algorithms",
      "Experience building and scaling backend services in production",
      "Solid grasp of relational and NoSQL databases",
      "Familiarity with containerization and orchestration tools",
      "Good understanding of system design principles",
      "Strong debugging and problem-solving skills"
    ],
    preferredSkills: [
      SKILLS.JAVA,
      SKILLS.SQL,
      SKILLS.POSTGRESQL,
      SKILLS.REST_APIS,
      SKILLS.DOCKER,
      SKILLS.GIT
    ],
    postedAt: daysAgo(8),
    applicationDeadline: daysFromNow(30),
    applyUrl: `${companies.oracle.website}/jobs/${generateId("backend", 3)}`,
    buddyInsight: {
      summary: "Strong Java and SQL match for this role.",
      strengths: [
        SKILLS.JAVA,
        SKILLS.SQL,
        SKILLS.POSTGRESQL
      ],
      gaps: [
        SKILLS.REST_APIS,
        SKILLS.DOCKER
      ],
    },
    matchScore: 88,
    isSaved: false,
  },
  {
    id: generateId("backend", 4),
    company: companies.zoho.name,
    companyLogo: companies.zoho.logo,
    title: "Python Developer",
    location: {
      city: "Chennai",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 8,
      maxSalary: 14,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 0,
      maximumExperience: 2,
    },
    employmentType: "Full Time",
    description: `${companies.zoho.name} is looking for a Python Developer to join our engineering team in Chennai. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build backend services and internal tools using Python",
      "Write reusable, testable, and efficient code",
      "Integrate third-party APIs and services into existing systems",
      "Maintain and improve existing Python codebases",
      "Collaborate with QA to identify and fix defects",
      "Document code and technical processes clearly"
    ],
    requirements: [
      "Strong proficiency in Python and its standard libraries",
      "Experience with at least one Python web framework",
      "Understanding of relational databases and SQL",
      "Familiarity with RESTful API design",
      "Good understanding of software testing principles"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.DJANGO,
      SKILLS.MYSQL,
      SKILLS.REST_APIS,
      SKILLS.GIT,
      SKILLS.LINUX
    ],
    postedAt: daysAgo(10),
    applicationDeadline: daysFromNow(33),
    applyUrl: `${companies.zoho.website}/jobs/${generateId("backend", 4)}`,
    buddyInsight: {
      summary: "Great entry point — your Python projects line up well here.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.DJANGO,
        SKILLS.MYSQL
      ],
      gaps: [
        SKILLS.REST_APIS,
        SKILLS.GIT
      ],
    },
    matchScore: 90,
    isSaved: false,
  },
  {
    id: generateId("backend", 5),
    company: companies.phonepe.name,
    companyLogo: companies.phonepe.logo,
    title: "Software Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 14,
      maxSalary: 24,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Full Time",
    description: `${companies.phonepe.name} is looking for a Software Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Develop and maintain features across the product's core codebase",
      "Work closely with cross-functional teams to ship reliable software",
      "Write clean, well-tested, and maintainable code",
      "Participate in sprint planning and technical design reviews",
      "Investigate and fix bugs reported by QA and customers",
      "Improve build, test, and deployment pipelines"
    ],
    requirements: [
      "Bachelor's degree in Computer Science or a related field",
      "Solid foundation in data structures, algorithms, and OOP",
      "Experience with version control systems like Git",
      "Ability to write clean, maintainable, and well-documented code",
      "Strong communication and collaboration skills",
      "Familiarity with CI/CD pipelines and automated testing"
    ],
    preferredSkills: [
      SKILLS.JAVA,
      SKILLS.SQL,
      SKILLS.KAFKA,
      SKILLS.REST_APIS,
      SKILLS.REDIS,
      SKILLS.GIT
    ],
    postedAt: daysAgo(12),
    applicationDeadline: daysFromNow(21),
    applyUrl: `${companies.phonepe.website}/jobs/${generateId("backend", 5)}`,
    buddyInsight: {
      summary: "Good fit — highlight any event-driven system experience.",
      strengths: [
        SKILLS.JAVA,
        SKILLS.SQL,
        SKILLS.KAFKA
      ],
      gaps: [
        SKILLS.REST_APIS,
        SKILLS.REDIS
      ],
    },
    matchScore: 74,
    isSaved: false,
  },
  {
    id: generateId("backend", 6),
    company: companies.razorpay.name,
    companyLogo: companies.razorpay.logo,
    title: "Backend Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 18,
      maxSalary: 30,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.razorpay.name} is looking for a Backend Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design, build, and maintain scalable backend services and APIs",
      "Optimize database queries and schema design for high-throughput systems",
      "Collaborate with product and frontend teams to define API contracts",
      "Write unit and integration tests to ensure code reliability",
      "Participate in code reviews and uphold engineering best practices",
      "Debug and resolve production issues with minimal downtime",
      "Contribute to system design discussions for new features"
    ],
    requirements: [
      "Strong understanding of data structures and algorithms",
      "Experience building and scaling backend services in production",
      "Solid grasp of relational and NoSQL databases",
      "Familiarity with containerization and orchestration tools",
      "Good understanding of system design principles",
      "Strong debugging and problem-solving skills"
    ],
    preferredSkills: [
      SKILLS.JAVA,
      SKILLS.KAFKA,
      SKILLS.REDIS,
      SKILLS.POSTGRESQL,
      SKILLS.AWS,
      SKILLS.REST_APIS
    ],
    postedAt: daysAgo(14),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.razorpay.website}/jobs/${generateId("backend", 6)}`,
    buddyInsight: {
      summary: "Your caching and messaging experience is a strong match.",
      strengths: [
        SKILLS.JAVA,
        SKILLS.KAFKA,
        SKILLS.REDIS
      ],
      gaps: [
        SKILLS.POSTGRESQL,
        SKILLS.AWS
      ],
    },
    matchScore: 92,
    isSaved: true,
  },
  {
    id: generateId("backend", 7),
    company: companies.cred.name,
    companyLogo: companies.cred.logo,
    title: "Backend Engineer",
    location: {
      city: "Bangalore",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 20,
      maxSalary: 32,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.cred.name} is looking for a Backend Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design, build, and maintain scalable backend services and APIs",
      "Optimize database queries and schema design for high-throughput systems",
      "Collaborate with product and frontend teams to define API contracts",
      "Write unit and integration tests to ensure code reliability",
      "Participate in code reviews and uphold engineering best practices",
      "Debug and resolve production issues with minimal downtime",
      "Contribute to system design discussions for new features"
    ],
    requirements: [
      "Strong understanding of data structures and algorithms",
      "Experience building and scaling backend services in production",
      "Solid grasp of relational and NoSQL databases",
      "Familiarity with containerization and orchestration tools",
      "Good understanding of system design principles",
      "Strong debugging and problem-solving skills"
    ],
    preferredSkills: [
      SKILLS.KOTLIN,
      SKILLS.POSTGRESQL,
      SKILLS.REDIS,
      SKILLS.KAFKA,
      SKILLS.AWS,
      SKILLS.REST_APIS
    ],
    postedAt: daysAgo(16),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.cred.website}/jobs/${generateId("backend", 7)}`,
    buddyInsight: {
      summary: "Solid match — Kotlin experience would set you apart here.",
      strengths: [
        SKILLS.KOTLIN,
        SKILLS.POSTGRESQL,
        SKILLS.REDIS
      ],
      gaps: [
        SKILLS.KAFKA,
        SKILLS.AWS
      ],
    },
    matchScore: 85,
    isSaved: false,
  },
];