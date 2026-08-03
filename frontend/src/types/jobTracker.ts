// src/types/jobTracker.ts

export type JobStatus =
  | "Wishlist"
  | "Applied"
  | "OA"
  | "Interview"
  | "Offer"
  | "Accepted"
  | "Rejected"
  | "Withdrawn";

export type WorkMode = "Remote" | "Hybrid" | "Onsite";

export interface InterviewDetails {
  interviewDate?: string;
  interviewType?: string;
  meetingLink?: string;
  interviewer?: string;
  interviewNotes?: string;
}

export interface OADetails {
  platform?: string;
  dueDate?: string;
  completed?: boolean;
}

export interface OfferDetails {
  salary?: string;
  joiningDate?: string;
  offerLetterUrl?: string;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  status: JobStatus;
  jobUrl: string;
  location: string;
  salary: string;
  appliedDate: string;
  deadline: string;
  notes: string;
  resumeName?: string;
  workMode?: WorkMode;
  recruiterName?: string;
  recruiterEmail?: string;
  interviewDetails?: InterviewDetails;
  oaDetails?: OADetails;
  offerDetails?: OfferDetails;
}

export interface TrackerStats {
  applied: number;
  interview: number;
  offers: number;
  rejected: number;
}

export interface FilterState {
  search: string;
  status: JobStatus | "All";
  company: string;
  sort: "Newest" | "Oldest" | "Deadline";
}

export interface NewApplication {
  company: string;
  role: string;
  jobUrl: string;
  location: string;
  salary: string;
  appliedDate: string;
  deadline: string;
  status: JobStatus;
  notes: string;
}