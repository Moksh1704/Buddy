import type { Job } from "../../types/job";
import { companies } from "../companies/index";
import { SKILLS } from "../skills/index";
import { generateId, daysAgo, daysFromNow } from "./helpers";

/** Internship job listings. */
export const internshipJobs: Job[] = [
  {
    id: generateId("internship", 1),
    company: companies.meesho.name,
    companyLogo: companies.meesho.logo,
    title: "Backend Engineer Intern",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 6,
      maxSalary: 10,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 0,
      maximumExperience: 1,
    },
    employmentType: "Internship",
    description: `${companies.meesho.name} is looking for a Backend Engineer Intern to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Assist in building and testing backend API endpoints",
      "Write unit tests for existing and new features",
      "Help investigate and fix low-priority bugs",
      "Participate in code reviews and team stand-ups",
      "Document code changes and learnings"
    ],
    requirements: [
      "Currently pursuing or recently completed a degree in Computer Science",
      "Basic understanding of data structures and algorithms",
      "Familiarity with at least one backend programming language",
      "Understanding of REST API concepts",
      "Eagerness to learn and take feedback well"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.FASTAPI,
      SKILLS.SQL,
      SKILLS.GIT,
      SKILLS.REST_APIS
    ],
    postedAt: daysAgo(46),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.meesho.website}/jobs/${generateId("internship", 1)}`,
    buddyInsight: {
      summary: "Internship-friendly — a great way to build production experience.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.FASTAPI,
        SKILLS.SQL
      ],
      gaps: [
        SKILLS.GIT,
        SKILLS.REST_APIS
      ],
    },
    matchScore: 82,
    isSaved: false,
  },
  {
    id: generateId("internship", 2),
    company: companies.salesforce.name,
    companyLogo: companies.salesforce.logo,
    title: "Software Engineer Intern",
    location: {
      city: "Bangalore",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 7,
      maxSalary: 11,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 0,
      maximumExperience: 1,
    },
    employmentType: "Internship",
    description: `${companies.salesforce.name} is looking for a Software Engineer Intern to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Contribute small, well-scoped features under senior engineer guidance",
      "Write tests for the code you ship",
      "Participate in daily stand-ups and sprint planning",
      "Learn and follow the team's code review process",
      "Shadow production incident response for learning purposes"
    ],
    requirements: [
      "Currently pursuing or recently completed a degree in Computer Science",
      "Basic proficiency in at least one programming language",
      "Understanding of fundamental programming concepts",
      "Familiarity with Git-based workflows",
      "Strong willingness to learn in a fast-paced environment"
    ],
    preferredSkills: [
      SKILLS.JAVA,
      SKILLS.SQL,
      SKILLS.GIT,
      SKILLS.REST_APIS,
      SKILLS.LINUX
    ],
    postedAt: daysAgo(48),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.salesforce.website}/jobs/${generateId("internship", 2)}`,
    buddyInsight: {
      summary: "Good entry-level match — your coursework projects are relevant.",
      strengths: [
        SKILLS.JAVA,
        SKILLS.SQL,
        SKILLS.GIT
      ],
      gaps: [
        SKILLS.REST_APIS,
        SKILLS.LINUX
      ],
    },
    matchScore: 69,
    isSaved: false,
  },
  {
    id: generateId("internship", 3),
    company: companies.intel.name,
    companyLogo: companies.intel.logo,
    title: "Python Developer Intern",
    location: {
      city: "Pune",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 6,
      maxSalary: 9,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 0,
      maximumExperience: 1,
    },
    employmentType: "Internship",
    description: `${companies.intel.name} is looking for a Python Developer Intern to join our engineering team in Pune. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Write and maintain small Python scripts and internal tools",
      "Fix simple bugs under the guidance of senior developers",
      "Assist with writing unit tests for existing modules",
      "Document code and setup instructions",
      "Participate in code reviews to learn team conventions"
    ],
    requirements: [
      "Currently pursuing or recently completed a degree in Computer Science",
      "Working knowledge of Python fundamentals",
      "Basic understanding of SQL and databases",
      "Familiarity with version control using Git",
      "Good problem-solving attitude and willingness to learn"
    ],
    preferredSkills: [
      SKILLS.PYTHON,
      SKILLS.SQL,
      SKILLS.GIT,
      SKILLS.LINUX
    ],
    postedAt: daysAgo(50),
    applicationDeadline: daysFromNow(30),
    applyUrl: `${companies.intel.website}/jobs/${generateId("internship", 3)}`,
    buddyInsight: {
      summary: "A solid first step — emphasize any personal Python projects.",
      strengths: [
        SKILLS.PYTHON,
        SKILLS.SQL,
        SKILLS.GIT
      ],
      gaps: [],
    },
    matchScore: 73,
    isSaved: false,
  },
];