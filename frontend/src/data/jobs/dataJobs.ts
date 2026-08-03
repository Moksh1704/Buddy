import type { Job } from "../../types/job";
import { companies } from "../companies/index";
import { SKILLS } from "../skills/index";
import { generateId, daysAgo, daysFromNow } from "./helpers";

/** Data engineering job listings. */
export const dataJobs: Job[] = [
  {
    id: generateId("data", 1),
    company: companies.swiggy.name,
    companyLogo: companies.swiggy.logo,
    title: "Data Engineer",
    location: {
      city: "Bangalore",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 14,
      maxSalary: 22,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Full Time",
    description: `${companies.swiggy.name} is looking for a Data Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design and maintain scalable ETL/ELT data pipelines",
      "Build and optimize data warehouses for analytics workloads",
      "Ensure data quality, consistency, and reliability across systems",
      "Collaborate with analytics and data science teams on data needs",
      "Monitor pipeline health and troubleshoot failures",
      "Automate recurring data workflows using orchestration tools"
    ],
    requirements: [
      "Strong SQL skills and experience with data modeling",
      "Experience building ETL/ELT pipelines at scale",
      "Familiarity with distributed data processing frameworks",
      "Experience with cloud data warehousing solutions",
      "Proficiency in Python for data pipeline development"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.SQL,
      SKILLS.KAFKA,
      SKILLS.SPARK,
      SKILLS.AIRFLOW,
      SKILLS.AWS
    ],
    postedAt: daysAgo(38),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.swiggy.website}/jobs/${generateId("data", 1)}`,
    buddyInsight: {
      summary: "Solid fit for your data pipeline experience.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.SQL,
        SKILLS.KAFKA
      ],
      gaps: [
        SKILLS.SPARK,
        SKILLS.AIRFLOW
      ],
    },
    matchScore: 80,
    isSaved: false,
  },
  {
    id: generateId("data", 2),
    company: companies.flipkart.name,
    companyLogo: companies.flipkart.logo,
    title: "Data Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 16,
      maxSalary: 26,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 2,
      maximumExperience: 4,
    },
    employmentType: "Full Time",
    description: `${companies.flipkart.name} is looking for a Data Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design and maintain scalable ETL/ELT data pipelines",
      "Build and optimize data warehouses for analytics workloads",
      "Ensure data quality, consistency, and reliability across systems",
      "Collaborate with analytics and data science teams on data needs",
      "Monitor pipeline health and troubleshoot failures",
      "Automate recurring data workflows using orchestration tools"
    ],
    requirements: [
      "Strong SQL skills and experience with data modeling",
      "Experience building ETL/ELT pipelines at scale",
      "Familiarity with distributed data processing frameworks",
      "Experience with cloud data warehousing solutions",
      "Proficiency in Python for data pipeline development"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.SQL,
      SKILLS.KAFKA,
      SKILLS.SPARK,
      SKILLS.AIRFLOW,
      SKILLS.POSTGRESQL
    ],
    postedAt: daysAgo(40),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.flipkart.website}/jobs/${generateId("data", 2)}`,
    buddyInsight: {
      summary: "Strong fit for your data engineering background.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.SQL,
        SKILLS.KAFKA
      ],
      gaps: [
        SKILLS.SPARK,
        SKILLS.AIRFLOW
      ],
    },
    matchScore: 91,
    isSaved: true,
  },
  {
    id: generateId("data", 3),
    company: companies.razorpay.name,
    companyLogo: companies.razorpay.logo,
    title: "Data Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 14,
      maxSalary: 22,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Contract",
    description: `${companies.razorpay.name} is looking for a Data Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design and maintain scalable ETL/ELT data pipelines",
      "Build and optimize data warehouses for analytics workloads",
      "Ensure data quality, consistency, and reliability across systems",
      "Collaborate with analytics and data science teams on data needs",
      "Monitor pipeline health and troubleshoot failures",
      "Automate recurring data workflows using orchestration tools"
    ],
    requirements: [
      "Strong SQL skills and experience with data modeling",
      "Experience building ETL/ELT pipelines at scale",
      "Familiarity with distributed data processing frameworks",
      "Experience with cloud data warehousing solutions",
      "Proficiency in Python for data pipeline development"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.SQL,
      SKILLS.KAFKA,
      SKILLS.AIRFLOW,
      SKILLS.POSTGRESQL,
      SKILLS.AWS
    ],
    postedAt: daysAgo(42),
    applicationDeadline: daysFromNow(30),
    applyUrl: `${companies.razorpay.website}/jobs/${generateId("data", 3)}`,
    buddyInsight: {
      summary: "Your SQL and Kafka experience is directly relevant here.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.SQL,
        SKILLS.KAFKA
      ],
      gaps: [
        SKILLS.AIRFLOW,
        SKILLS.POSTGRESQL
      ],
    },
    matchScore: 77,
    isSaved: false,
  },
  {
    id: generateId("data", 4),
    company: companies.microsoft.name,
    companyLogo: companies.microsoft.logo,
    title: "Data Engineer",
    location: {
      city: "Hyderabad",
      workMode: "Hybrid",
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
    description: `${companies.microsoft.name} is looking for a Data Engineer to join our engineering team in Hyderabad. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Design and maintain scalable ETL/ELT data pipelines",
      "Build and optimize data warehouses for analytics workloads",
      "Ensure data quality, consistency, and reliability across systems",
      "Collaborate with analytics and data science teams on data needs",
      "Monitor pipeline health and troubleshoot failures",
      "Automate recurring data workflows using orchestration tools"
    ],
    requirements: [
      "Strong SQL skills and experience with data modeling",
      "Experience building ETL/ELT pipelines at scale",
      "Familiarity with distributed data processing frameworks",
      "Experience with cloud data warehousing solutions",
      "Proficiency in Python for data pipeline development"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.SQL,
      SKILLS.SPARK,
      SKILLS.AZURE,
      SKILLS.AIRFLOW,
      SKILLS.POSTGRESQL
    ],
    postedAt: daysAgo(44),
    applicationDeadline: daysFromNow(33),
    applyUrl: `${companies.microsoft.website}/jobs/${generateId("data", 4)}`,
    buddyInsight: {
      summary: "Good match — Azure data tooling experience would help here.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.SQL,
        SKILLS.SPARK
      ],
      gaps: [
        SKILLS.AZURE,
        SKILLS.AIRFLOW
      ],
    },
    matchScore: 84,
    isSaved: false,
  },
];