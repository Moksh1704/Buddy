// src/types/jobMatch.ts

export type MatchStatus =
  | "Excellent Match"
  | "Good Match"
  | "Average Match"
  | "Poor Match";

export interface BreakdownItem {
  label: string;
  value: number;
}

export interface Skill {
  id: string;
  name: string;
  importance: "High" | "Medium" | "Low";
  reason: string;
  learningUrl?: string;
}

export interface Keyword {
  id: string;
  term: string;
  matched: boolean;
}

export interface Requirement {
  id: string;
  requirement: string;
  matched: boolean;
  resumeEvidence?: string;
}

export interface Improvement {
  id: string;
  title: string;
  reason: string;
  currentText?: string;
  suggestedText?: string;
}

export interface InterviewPrediction {
  probability: number;
  confidence: "High" | "Medium" | "Low";
  topics: string[];
}

export interface MarketInsight {
  id: string;
  title: string;
  value: string;
  description: string;
}

export interface JobMatchResult {
  overallMatch: number;
  matchStatus: MatchStatus;
  summary: string;
  breakdown: BreakdownItem[];
  missingSkills: Skill[];
  matchingSkills: Skill[];
  missingKeywords: Keyword[];
  improvements: Improvement[];
  requirements: Requirement[];
  interviewPrediction: InterviewPrediction;
  marketInsights: MarketInsight[];
}