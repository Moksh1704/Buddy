// src/data/jobMatch/mockJobMatch.ts
import type { JobMatchResult } from "@/types/jobMatch";

export const mockJobMatch: JobMatchResult = {
  overallMatch: 86,
  matchStatus: "Excellent Match",
  summary:
    "Your resume already aligns well with this role. The biggest improvements would be Docker, CI/CD and measurable achievements.",
  breakdown: [
    { label: "Skills", value: 95 },
    { label: "Projects", value: 88 },
    { label: "Experience", value: 80 },
    { label: "Keywords", value: 91 },
    { label: "Education", value: 100 },
  ],
  missingSkills: [
    {
      id: "skill-docker",
      name: "Docker",
      importance: "High",
      reason: "Listed as a core requirement in the job posting.",
    },
    {
      id: "skill-k8s",
      name: "Kubernetes",
      importance: "Medium",
      reason: "Preferred for deployment orchestration.",
    },
    {
      id: "skill-cicd",
      name: "CI/CD",
      importance: "High",
      reason: "Mentioned multiple times across the job description.",
    },
  ],
  matchingSkills: [
    {
      id: "skill-fastapi",
      name: "FastAPI",
      importance: "High",
      reason: "Directly matches your backend project experience.",
    },
    {
      id: "skill-python",
      name: "Python",
      importance: "High",
      reason: "Primary language required for this role.",
    },
    {
      id: "skill-postgres",
      name: "PostgreSQL",
      importance: "Medium",
      reason: "Used PostgreSQL in UniVerse.",
    },
    {
      id: "skill-rest",
      name: "REST APIs",
      importance: "Medium",
      reason: "Matches your backend project experience.",
    },
  ],
  missingKeywords: [
    { id: "kw-rest", term: "REST API", matched: false },
    { id: "kw-microservices", term: "Microservices", matched: false },
    { id: "kw-agile", term: "Agile", matched: false },
    { id: "kw-auth", term: "Authentication", matched: false },
    { id: "kw-monitoring", term: "Monitoring", matched: false },
  ],
  improvements: [
    {
      id: "imp-docker",
      title: "Mention Docker experience",
      reason: "Docker appears as a required skill in this job description.",
    },
    {
      id: "imp-metrics",
      title: "Add measurable achievements",
      reason: "Quantified results improve credibility with recruiters.",
    },
    {
      id: "imp-jwt",
      title: "Mention JWT Authentication",
      reason: "Authentication is called out directly in the requirements.",
    },
    {
      id: "imp-summary",
      title: "Improve Professional Summary",
      reason: "A tailored summary increases relevance for this specific role.",
    },
    {
      id: "imp-cicd",
      title: "Add CI/CD pipeline experience",
      reason: "CI/CD is listed as a core expectation for this position.",
    },
  ],
  requirements: [
    {
      id: "req-fastapi",
      requirement: "FastAPI",
      matched: true,
      resumeEvidence: "Built multiple FastAPI backend applications",
    },
    {
      id: "req-postgres",
      requirement: "PostgreSQL",
      matched: true,
      resumeEvidence: "Used PostgreSQL in UniVerse",
    },
    {
      id: "req-docker",
      requirement: "Docker",
      matched: false,
      resumeEvidence: "Not mentioned in resume",
    },
    {
      id: "req-k8s",
      requirement: "Kubernetes",
      matched: false,
    },
  ],
  interviewPrediction: {
    probability: 82,
    confidence: "High",
    topics: ["FastAPI", "Docker", "JWT", "PostgreSQL"],
  },
  marketInsights: [
    {
      id: "market-salary",
      title: "Salary",
      value: "₹18–24 LPA",
      description: "Based on similar job postings.",
    },
    {
      id: "market-experience",
      title: "Experience",
      value: "2–4 Years",
      description: "Typical range for this role.",
    },
    {
      id: "market-workmode",
      title: "Work Mode",
      value: "Hybrid",
      description: "Most postings offer hybrid arrangements.",
    },
    {
      id: "market-topskill",
      title: "Top Skill",
      value: "Docker",
      description: "Most frequently listed gap across postings.",
    },
  ],
};