import type { Job } from "../../types/job";
import { companies } from "../companies/index";
import { SKILLS } from "../skills/index";
import { generateId, daysAgo, daysFromNow } from "./helpers";

/** Full-stack engineering job listings. */
export const fullStackJobs: Job[] = [
  {
    id: generateId("fullstack", 1),
    company: companies.amazon.name,
    companyLogo: companies.amazon.logo,
    title: "Full Stack Engineer",
    location: {
      city: "Hyderabad",
      workMode: "Onsite",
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
    description: `${companies.amazon.name} is looking for a Full Stack Engineer to join our engineering team in Hyderabad. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build end-to-end features across frontend and backend systems",
      "Design and implement REST APIs consumed by web and mobile clients",
      "Develop responsive, accessible UI components",
      "Collaborate with designers to translate mockups into working products",
      "Write automated tests for both frontend and backend code",
      "Improve application performance and load times"
    ],
    requirements: [
      "Experience with a modern JavaScript framework such as React",
      "Solid understanding of backend development and REST APIs",
      "Familiarity with relational or NoSQL databases",
      "Understanding of responsive design and cross-browser compatibility",
      "Experience with Git and collaborative development workflows"
    ],
    preferredSkills: [
      SKILLS.REACT,
      SKILLS.NODE_JS,
      SKILLS.TYPESCRIPT,
      SKILLS.AWS,
      SKILLS.REST_APIS,
      SKILLS.DOCKER
    ],
    postedAt: daysAgo(30),
    applicationDeadline: daysFromNow(24),
    applyUrl: `${companies.amazon.website}/jobs/${generateId("fullstack", 1)}`,
    buddyInsight: {
      summary: "Great alignment with your full-stack project history.",
      strengths: [
        SKILLS.REACT,
        SKILLS.NODE_JS,
        SKILLS.TYPESCRIPT
      ],
      gaps: [
        SKILLS.AWS,
        SKILLS.REST_APIS
      ],
    },
    matchScore: 89,
    isSaved: true,
  },
  {
    id: generateId("fullstack", 2),
    company: companies.freshworks.name,
    companyLogo: companies.freshworks.logo,
    title: "Full Stack Engineer",
    location: {
      city: "Chennai",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 10,
      maxSalary: 18,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Full Time",
    description: `${companies.freshworks.name} is looking for a Full Stack Engineer to join our engineering team in Chennai. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build end-to-end features across frontend and backend systems",
      "Design and implement REST APIs consumed by web and mobile clients",
      "Develop responsive, accessible UI components",
      "Collaborate with designers to translate mockups into working products",
      "Write automated tests for both frontend and backend code",
      "Improve application performance and load times"
    ],
    requirements: [
      "Experience with a modern JavaScript framework such as React",
      "Solid understanding of backend development and REST APIs",
      "Familiarity with relational or NoSQL databases",
      "Understanding of responsive design and cross-browser compatibility",
      "Experience with Git and collaborative development workflows"
    ],
    preferredSkills: [
      SKILLS.REACT,
      SKILLS.NODE_JS,
      SKILLS.MONGODB,
      SKILLS.REST_APIS,
      SKILLS.TYPESCRIPT,
      SKILLS.GIT
    ],
    postedAt: daysAgo(32),
    applicationDeadline: daysFromNow(27),
    applyUrl: `${companies.freshworks.website}/jobs/${generateId("fullstack", 2)}`,
    buddyInsight: {
      summary: "Your React and Node.js skills line up well with this role.",
      strengths: [
        SKILLS.REACT,
        SKILLS.NODE_JS,
        SKILLS.MONGODB
      ],
      gaps: [
        SKILLS.REST_APIS,
        SKILLS.TYPESCRIPT
      ],
    },
    matchScore: 76,
    isSaved: false,
  },
  {
    id: generateId("fullstack", 3),
    company: companies.paytm.name,
    companyLogo: companies.paytm.logo,
    title: "Full Stack Engineer",
    location: {
      city: "Delhi",
      workMode: "Onsite",
    },
    salary: {
      minSalary: 8,
      maxSalary: 15,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 0,
      maximumExperience: 2,
    },
    employmentType: "Full Time",
    description: `${companies.paytm.name} is looking for a Full Stack Engineer to join our engineering team in Delhi. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build end-to-end features across frontend and backend systems",
      "Design and implement REST APIs consumed by web and mobile clients",
      "Develop responsive, accessible UI components",
      "Collaborate with designers to translate mockups into working products",
      "Write automated tests for both frontend and backend code",
      "Improve application performance and load times"
    ],
    requirements: [
      "Experience with a modern JavaScript framework such as React",
      "Solid understanding of backend development and REST APIs",
      "Familiarity with relational or NoSQL databases",
      "Understanding of responsive design and cross-browser compatibility",
      "Experience with Git and collaborative development workflows"
    ],
    preferredSkills: [
      SKILLS.REACT,
      SKILLS.NODE_JS,
      SKILLS.MONGODB,
      SKILLS.TYPESCRIPT,
      SKILLS.REST_APIS,
      SKILLS.GIT
    ],
    postedAt: daysAgo(34),
    applicationDeadline: daysFromNow(30),
    applyUrl: `${companies.paytm.website}/jobs/${generateId("fullstack", 3)}`,
    buddyInsight: {
      summary: "Good entry-level match for your current skill set.",
      strengths: [
        SKILLS.REACT,
        SKILLS.NODE_JS,
        SKILLS.MONGODB
      ],
      gaps: [
        SKILLS.TYPESCRIPT,
        SKILLS.REST_APIS
      ],
    },
    matchScore: 68,
    isSaved: false,
  },
  {
    id: generateId("fullstack", 4),
    company: companies.flipkart.name,
    companyLogo: companies.flipkart.logo,
    title: "Full Stack Engineer",
    location: {
      city: "Bangalore",
      workMode: "Hybrid",
    },
    salary: {
      minSalary: 12,
      maxSalary: 20,
      currency: "INR",
      salaryUnit: "LPA",
    },
    experience: {
      minimumExperience: 1,
      maximumExperience: 3,
    },
    employmentType: "Contract",
    description: `${companies.flipkart.name} is looking for a Full Stack Engineer to join our engineering team in Bangalore. You'll work on high-impact systems used by millions of users, collaborating closely with product, design, and engineering to ship reliable, scalable software.`,
    responsibilities: [
      "Build end-to-end features across frontend and backend systems",
      "Design and implement REST APIs consumed by web and mobile clients",
      "Develop responsive, accessible UI components",
      "Collaborate with designers to translate mockups into working products",
      "Write automated tests for both frontend and backend code",
      "Improve application performance and load times"
    ],
    requirements: [
      "Experience with a modern JavaScript framework such as React",
      "Solid understanding of backend development and REST APIs",
      "Familiarity with relational or NoSQL databases",
      "Understanding of responsive design and cross-browser compatibility",
      "Experience with Git and collaborative development workflows"
    ],
    preferredSkills: [
      SKILLS.REACT,
      SKILLS.TYPESCRIPT,
      SKILLS.REST_APIS,
      SKILLS.GRAPHQL,
      SKILLS.GIT,
      SKILLS.DOCKER
    ],
    postedAt: daysAgo(36),
    applicationDeadline: daysFromNow(33),
    applyUrl: `${companies.flipkart.website}/jobs/${generateId("fullstack", 4)}`,
    buddyInsight: {
      summary: "Consider adding GraphQL experience to strengthen this application.",
      strengths: [
        SKILLS.REACT,
        SKILLS.TYPESCRIPT,
        SKILLS.REST_APIS
      ],
      gaps: [
        SKILLS.GRAPHQL,
        SKILLS.GIT
      ],
    },
    matchScore: 72,
    isSaved: false,
  },
];