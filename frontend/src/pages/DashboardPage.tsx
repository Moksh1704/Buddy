import { Dashboard } from "@/components/dashboard/Dashboard";
import type { StatCardProps } from "@/components/dashboard/StatCard";
import type { HeroProps } from "@/components/dashboard/Hero";
import type { PlanTask, TodaysPlanProps } from "@/components/dashboard/TodaysPlan";
import type { BuddyCoachProps } from "@/components/dashboard/BuddyCoach";
import type { Application, RecentApplicationsProps } from "@/components/dashboard/RecentApplications";
import type { Interview, UpcomingInterviewsProps } from "@/components/dashboard/UpcomingInterviews";
import { Briefcase, Calendar } from "lucide-react";

const heroData: HeroProps = {
  userName: "Moksha",
  goalCompleted: 3,
  goalTarget: 5,
};

const todaysTasks: PlanTask[] = [
  {
    id: "1",
    title: "Apply to Backend Engineer roles",
    description: "Target companies with 80%+ match",
    completed: false,
    estimatedMinutes: 30,
    priority: "high",
  },
  {
    id: "2",
    title: "Practice SQL",
    description: "Joins and subqueries",
    completed: true,
    estimatedMinutes: 20,
    priority: "medium",
  },
  {
    id: "3",
    title: "Update Resume",
    description: "Add Docker project",
    completed: false,
    estimatedMinutes: 15,
    priority: "low",
  },
];

const todaysPlanData: TodaysPlanProps = {
  tasks: todaysTasks,
  nextRecommendation:
    "Complete your Backend applications before practising DSA.",
};

const buddyCoachData: BuddyCoachProps = {
  resumeScore: 88,
  scoreTrend: { direction: "up", label: "+4% this week" },
  message: "You're getting closer. Keep applying consistently.",
};

const statsData: StatCardProps[] = [
  {
    label: "Applications",
    value: "24",
    subtitle: "This month",
    icon: Briefcase,
    trend: { direction: "up", label: "+12% this month" },
    to: "/applications",
  },
  {
    label: "Interviews",
    value: "5",
    subtitle: "Upcoming",
    icon: Calendar,
    trend: { direction: "up", label: "+2 this month" },
    to: "/interviews",
  },
];

const recentApplicationsData: RecentApplicationsProps = {
  applications: [
    {
      id: "1",
      company: "Google",
      role: "Backend Engineer",
      status: "interviewing",
      appliedDate: "2026-07-18",
      nextAction: "Technical interview on Aug 1",
    },
    {
      id: "2",
      company: "Stripe",
      role: "Full-Stack Engineer",
      status: "in_review",
      appliedDate: "2026-07-21",
      nextAction: "Awaiting recruiter reply",
    },
    {
      id: "3",
      company: "Atlassian",
      role: "Software Engineer",
      status: "applied",
      appliedDate: "2026-07-25",
      nextAction: "Application under review",
    },
  ] as Application[],
};

const upcomingInterviewsData: UpcomingInterviewsProps = {
  interviews: [
    {
      id: "1",
      company: "Google",
      role: "Backend Engineer",
      date: "2026-08-01",
      time: "10:30 AM",
      interviewType: "Technical",
    },
    {
      id: "2",
      company: "Stripe",
      role: "Full-Stack Engineer",
      date: "2026-08-05",
      time: "2:00 PM",
      interviewType: "System Design",
    },
  ] as Interview[],
};

export function DashboardPage() {
  return (
    <Dashboard
      hero={heroData}
      todaysPlan={todaysPlanData}
      buddyCoach={buddyCoachData}
      stats={statsData}
      recentApplications={recentApplicationsData}
      upcomingInterviews={upcomingInterviewsData}
    />
  );
}