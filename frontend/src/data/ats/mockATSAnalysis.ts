// src/data/ats/mockATSAnalysis.ts

import type { ATSAnalysis } from "@/types/ats";

export const mockATSAnalysis: ATSAnalysis = {
  resume: {
    id: "resume-01",
    name: "Mok_Resume_AI_Engineer.pdf",
    jobRole: "AI Engineer",
    lastAnalyzed: "2026-08-01T10:32:00.000Z",
    fileUrl: "/mock/resume-preview.pdf",
    pageCount: 1,
  },
  score: {
    overall: 78,
    status: "good",
    statusLabel: "Good",
    summary:
      "Strong technical foundation. A few targeted fixes will push this into the top tier for AI Engineer roles.",
  },
  buddyReview: {
    message:
      "Your resume is already competitive for most AI Engineer roles.\n\nThe biggest improvements I'd recommend are:",
    recommendations: [
      "Mention Docker",
      "Mention REST APIs",
      "Add measurable achievements",
      "Mention CI/CD",
    ],
    closingLine: "Overall you're close.",
    interviewReadiness: 4,
  },
  keywords: {
    matched: [
      { term: "Python" },
      { term: "FastAPI" },
      { term: "React" },
      { term: "Machine Learning" },
      { term: "RAG" },
      { term: "SQL" },
      { term: "Git" },
    ],
    missing: [
      { term: "Docker" },
      { term: "REST APIs" },
      { term: "CI/CD" },
      { term: "Kubernetes" },
      { term: "Unit Testing" },
    ],
  },
  structure: [
    { label: "Contact Information", status: "complete" },
    { label: "Experience", status: "complete" },
    { label: "Summary", status: "warning", note: "Missing" },
    { label: "Education", status: "complete" },
    { label: "Skills", status: "complete" },
  ],
  contentQuality: [
    { section: "Experience", rating: "Good" },
    { section: "Projects", rating: "Excellent" },
    { section: "Summary", rating: "Needs Work", note: "Section is missing" },
    { section: "Education", rating: "Good" },
  ],
  improvements: [
    {
      id: "imp-1",
      title: "Add a professional summary",
      reason: "Recruiters scan the top third first — a 2-line summary anchors your positioning.",
      applied: false,
    },
    {
      id: "imp-2",
      title: "Quantify project impact",
      reason: "Replace 'improved performance' with measurable numbers where possible.",
      applied: false,
    },
    {
      id: "imp-3",
      title: "Mention Docker and CI/CD explicitly",
      reason: "These are frequently parsed keywords for AI Engineer postings.",
      applied: false,
    },
    {
      id: "imp-4",
      title: "Tighten bullet phrasing",
      reason: "Lead each bullet with a strong action verb, remove filler words.",
      applied: false,
    },
  ],
  estimatedScoreAfterImprovements: 91,
  versions: [
    {
      id: "v3",
      label: "Current Resume — v3",
      isActive: true,
      updatedAt: "2026-08-01T10:32:00.000Z",
    },
    {
      id: "v2",
      label: "v2",
      isActive: false,
      updatedAt: "2026-07-18T09:10:00.000Z",
    },
    {
      id: "v1",
      label: "v1",
      isActive: false,
      updatedAt: "2026-07-02T14:45:00.000Z",
    },
  ],
};