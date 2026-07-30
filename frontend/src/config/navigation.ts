import {
  LayoutDashboard,
  Briefcase,
  FileText,
  FileSearch,
  Sparkles,
  Mic,
  ListChecks,
  User,
  Settings,
} from "lucide-react";
import type { NavSection } from "@/types/navigation";

/**
 * Project Buddy's navigation tree. Structure/rendering is unchanged
 * from the original scaffold — Sidebar still just renders whatever
 * this array contains. Only the entries themselves are new.
 */
export const navSections: NavSection[] = [
  {
    items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    title: "Job Search",
    items: [
      { label: "Jobs", href: "/jobs", icon: Briefcase },
      { label: "Resume", href: "/resume", icon: FileText },
      { label: "ATS Analysis", href: "/ats-analysis", icon: FileSearch },
      { label: "AI Resume Builder", href: "/ai-resume-builder", icon: Sparkles },
      { label: "Interview Prep", href: "/interview-prep", icon: Mic },
      { label: "Job Tracker", href: "/job-tracker", icon: ListChecks },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: User },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];