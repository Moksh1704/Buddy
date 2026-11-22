// types/resume.ts
// Shared type contracts for the Resume Workspace module.
// Every component in components/resume/ is prop-driven off these types.

/** Lifecycle status of the resume currently loaded in the workspace. */
export type ResumeStatus = "empty" | "uploading" | "processing" | "ready" | "error";

/** A single uploaded resume file (mock metadata only — no binary/backend concerns here). */
export interface ResumeFile {
  id: string;
  fileName: string;
  fileType: "pdf" | "docx" | "txt";
  sizeKB: number;
  uploadedAt: string; // ISO date string
  status: ResumeStatus;
  parsedText?: string;
}

/** One scored category inside the overall resume score breakdown. */
export interface ResumeScoreCategory {
  id: string;
  label: string; // e.g. "ATS Compatibility", "Impact & Metrics", "Formatting"
  score: number; // 0-100
}

/** High-level summary stats shown at the top of the workspace. */
export interface ResumeSummaryData {
  overallScore: number; // 0-100
  atsScore?: number; // 0-100
  lastUpdated?: string; // ISO date string
  wordCount?: number;
  sectionsDetected?: number;
  targetRole?: string;
  categories?: ResumeScoreCategory[];
  summaryText?: string;
  strengths?: string[];
  missingKeywords?: string[];
  weakSections?: string[];
  strongSections?: string[];
  improvements?: string[];
  estimatedScoreAfterImprovements?: number | null;
}

/** A single quick action available in the workspace (upload new, tailor, export, etc.). */
export type ResumeActionId =
  | "upload-new"
  | "tailor-to-job"
  | "improve-with-ai"
  | "download-pdf"
  | "download-docx"
  | "share-link";

export interface ResumeAction {
  id: ResumeActionId;
  label: string;
  description: string;
  variant: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}

/** Severity/category of an AI-generated insight. */
export type ResumeInsightType = "strength" | "warning" | "suggestion";

export interface ResumeInsight {
  id: string;
  type: ResumeInsightType;
  title: string;
  description: string;
  section?: string; // e.g. "Experience", "Skills"
}

/** A saved version of the resume, for the history/version-timeline component. */
export interface ResumeVersion {
  id: string;
  versionLabel: string; // e.g. "v3", "Before ML Engineer application"
  createdAt: string; // ISO date string
  changeSummary: string;
  isActive: boolean;
}

/** A single content block/section inside the resume preview. */
export interface ResumeSection {
  id: string;
  title: string; // e.g. "Experience", "Education", "Skills"
  content: string[]; // rendered as bullet lines or paragraphs
  order: number;
}

/** Full parsed-resume shape used to drive the preview pane. */
export interface ResumePreviewData {
  fileName: string;
  candidateName?: string;
  headline?: string;
  sections?: ResumeSection[];
  parsedText?: string;
  status?: string;
}

/** Root state shape for the Resume page — assembled from mock data for now. */
export interface ResumeWorkspaceData {
  file: ResumeFile | null;
  summary: ResumeSummaryData | null;
  actions: ResumeAction[];
  insights: ResumeInsight[];
  history: ResumeVersion[];
  preview: ResumePreviewData | null;
}