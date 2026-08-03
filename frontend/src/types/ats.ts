// src/types/ats.ts

export type ATSStatus = "excellent" | "good" | "needs-work" | "poor";

export type QualityRating = "Excellent" | "Good" | "Needs Work" | "Poor";

export type StructureStatus = "complete" | "warning" | "missing";

export interface ResumeMeta {
  id: string;
  name: string;
  jobRole: string;
  lastAnalyzed: string; // ISO date string
  fileUrl: string; // rendered resume (image/pdf pages) for the viewer
  pageCount: number;
}

export interface ATSScore {
  overall: number; // 0-100
  status: ATSStatus;
  statusLabel: string;
  summary: string;
}

export interface BuddyReviewData {
  message: string;
  recommendations: string[];
  closingLine: string;
  interviewReadiness: number; // 0-5
}

export interface KeywordItem {
  term: string;
  occurrences?: number;
}

export interface KeywordAnalysisData {
  matched: KeywordItem[];
  missing: KeywordItem[];
}

export interface StructureCheckItem {
  label: string;
  status: StructureStatus;
  note?: string;
}

export interface ContentQualityItem {
  section: string;
  rating: QualityRating;
  note?: string;
}

export interface AIImprovement {
  id: string;
  title: string;
  reason: string;
  applied: boolean;
}

export interface ResumeVersion {
  id: string;
  label: string; // e.g. "v3"
  isActive: boolean;
  updatedAt: string;
}

export interface ATSAnalysis {
  resume: ResumeMeta;
  score: ATSScore;
  buddyReview: BuddyReviewData;
  keywords: KeywordAnalysisData;
  structure: StructureCheckItem[];
  contentQuality: ContentQualityItem[];
  improvements: AIImprovement[];
  estimatedScoreAfterImprovements: number;
  versions: ResumeVersion[];
}

export type ATSTabId =
  | "buddy-review"
  | "keywords"
  | "structure"
  | "content-quality"
  | "ai-improvements";

export interface ATSTabDefinition {
  id: ATSTabId;
  label: string;
}