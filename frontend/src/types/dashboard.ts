export interface DashboardResume {
  uploaded: boolean;
  filename: string | null;
  uploaded_at: string | null;
  latest_ats_score: number | null;
}

export interface DashboardJobs {
  total_jobs: number;
  eligible_jobs: number;
  new_jobs_today: number;
  saved_jobs: number;
}

export interface DashboardApplications {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
}

export interface DashboardRecentApplication {
  id: string;
  company: string;
  role: string;
  status: string;
  applied_at: string;
}

export interface DashboardUpcomingInterview {
  id: string;
  company: string;
  role: string;
  interview_date: string;
  interview_type: string | null;
}

export interface DashboardJobMatch {
  average_match_score: number;
  highest_match_score: number;
  recently_matched_jobs: Array<{
    id: string;
    title: string;
    company: string;
    match_score: number;
  }>;
}

export interface DashboardData {
  user_name?: string;
  resume: DashboardResume;
  jobs: DashboardJobs;
  applications: DashboardApplications;
  recent_applications: DashboardRecentApplication[];
  upcoming_interviews: DashboardUpcomingInterview[];
  job_match: DashboardJobMatch;
  next_action: string;
  notifications: string[];
}
