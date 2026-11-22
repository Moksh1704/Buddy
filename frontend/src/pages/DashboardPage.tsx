import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Briefcase, Calendar, FileText, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/axios";
import { Dashboard } from "@/components/dashboard/Dashboard";
import type { StatCardProps } from "@/components/dashboard/StatCard";
import type { DashboardData } from "@/types/dashboard";
import type { Application } from "@/components/dashboard/RecentApplications";
import type { Interview } from "@/components/dashboard/UpcomingInterviews";

// Fallback demo data if backend server is not running
const fallbackDashboardData: DashboardData = {
  user_name: "Moksha",
  resume: {
    uploaded: true,
    filename: "Sai Moksha Naimisha Namburu.pdf",
    uploaded_at: new Date().toISOString(),
    latest_ats_score: 88,
  },
  jobs: {
    total_jobs: 34,
    eligible_jobs: 14,
    new_jobs_today: 6,
    saved_jobs: 3,
  },
  applications: {
    total: 8,
    applied: 5,
    interview: 2,
    offer: 1,
    rejected: 0,
  },
  recent_applications: [
    {
      id: "demo-1",
      company: "Google",
      role: "Backend Engineer",
      status: "interview",
      applied_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: "demo-2",
      company: "Stripe",
      role: "Full-Stack Engineer",
      status: "applied",
      applied_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      id: "demo-3",
      company: "Atlassian",
      role: "Software Engineer",
      status: "offer",
      applied_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    },
  ],
  upcoming_interviews: [
    {
      id: "demo-int-1",
      company: "Google",
      role: "Backend Engineer",
      interview_date: new Date(Date.now() + 3 * 86400000).toISOString(),
      interview_type: "System Design",
    },
  ],
  job_match: {
    average_match_score: 82,
    highest_match_score: 94,
    recently_matched_jobs: [],
  },
  next_action: "Prepare for your upcoming Technical Interview with Google.",
  notifications: ["Resume analyzed successfully", "6 new jobs matched your profile"],
};

function formatInterviewTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "10:00 AM";
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-label="Loading dashboard...">
      {/* Hero skeleton */}
      <div className="h-40 w-full rounded-2xl bg-card border border-border" />

      {/* 4 StatCards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-card border border-border" />
        ))}
      </div>

      {/* 2-column content skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-96 rounded-2xl bg-card border border-border lg:col-span-2" />
        <div className="flex flex-col gap-6 lg:col-span-1">
          <div className="h-52 rounded-2xl bg-card border border-border" />
          <div className="h-44 rounded-2xl bg-card border border-border" />
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();

  const {
    data: apiData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await apiClient.get<DashboardData>("/dashboard/");
      return response.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // Use live data if connected, otherwise fallback to demo data with an indicator
  const isOffline = isError || !apiData;
  const data: DashboardData = apiData || fallbackDashboardData;

  // 1. Hero Props
  const heroProps = {
    userName: data.user_name || "Moksha",
    nextAction: data.next_action,
    resumeUploaded: data.resume.uploaded,
    resumeFilename: data.resume.filename,
  };

  // 2. 4 Core Stat Cards
  const statsData: StatCardProps[] = [
    {
      label: "Applications",
      value: data.applications.total,
      subtitle: `${data.applications.applied} active · ${data.applications.offer} offers`,
      icon: Briefcase,
      to: "/job-tracker",
    },
    {
      label: "Interviews",
      value: data.applications.interview,
      subtitle: `${data.upcoming_interviews.length} upcoming scheduled`,
      icon: Calendar,
      to: "/job-tracker",
    },
    {
      label: "Available Jobs",
      value: data.jobs.total_jobs,
      subtitle: `${data.jobs.new_jobs_today} new today · ${data.jobs.eligible_jobs} eligible`,
      icon: Sparkles,
      to: "/jobs",
    },
    {
      label: "ATS Resume Score",
      value: data.resume.uploaded
        ? data.resume.latest_ats_score !== null && data.resume.latest_ats_score !== undefined
          ? `${data.resume.latest_ats_score}%`
          : "Active"
        : "Missing",
      subtitle: data.resume.uploaded
        ? data.resume.latest_ats_score !== null && data.resume.latest_ats_score !== undefined
          ? "Target 80%+ match"
          : "Run ATS analysis"
        : "Upload to analyze",
      icon: FileText,
      to: "/resume",
    },
  ];

  // 3. Recent Applications
  const recentApplicationsData = {
    applications: data.recent_applications.map(
      (app): Application => ({
        id: app.id,
        company: app.company,
        role: app.role,
        status: app.status,
        appliedDate: app.applied_at ? app.applied_at.split("T")[0] : "",
        nextAction: "",
      })
    ),
    onViewAll: () => navigate("/job-tracker"),
    onApplicationClick: (app: Application) => navigate(`/job-tracker/${app.id}`),
  };

  // 4. Upcoming Interviews
  const upcomingInterviewsData = {
    interviews: data.upcoming_interviews.map(
      (iv): Interview => ({
        id: iv.id,
        company: iv.company,
        role: iv.role,
        date: iv.interview_date ? iv.interview_date.split("T")[0] : "",
        time: formatInterviewTime(iv.interview_date),
        interviewType: iv.interview_type || "Technical",
      })
    ),
    onViewAll: () => navigate("/job-tracker"),
    onInterviewClick: () => navigate("/job-tracker"),
  };

  // 5. Buddy Coach
  const buddyCoachData = {
    resumeScore: data.resume.latest_ats_score,
    scoreTrend:
      data.resume.latest_ats_score && data.resume.latest_ats_score >= 80
        ? { direction: "up" as const, label: "Strong ATS profile" }
        : undefined,
    message: data.next_action,
    onContinueJobSearch: () => navigate("/jobs"),
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Optional Offline Banner if backend is not reachable */}
      {isOffline && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-400">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              <strong>Demo Mode:</strong> Backend server is currently offline or unreachable. Displaying cached dashboard data.
            </span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1 font-semibold underline hover:no-underline disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
            Retry
          </button>
        </div>
      )}

      <Dashboard
        hero={heroProps}
        stats={statsData}
        recentApplications={recentApplicationsData}
        upcomingInterviews={upcomingInterviewsData}
        buddyCoach={buddyCoachData}
      />
    </div>
  );
}
