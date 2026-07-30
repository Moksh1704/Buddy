import { Dashboard } from "@/components/dashboard/Dashboard";
import {
  Briefcase,
  FileText,
  Calendar,
  Sparkles,
} from "lucide-react";

export function DashboardPage() {
  return (
    <Dashboard
      stats={[
        {
          title: "Applications",
          value: "24",
          icon: Briefcase,
          trend: { value: "+12%", direction: "up" },
        },
        {
          title: "Interviews",
          value: "5",
          icon: Calendar,
          trend: { value: "+2", direction: "up" },
        },
        {
          title: "Resume Score",
          value: "88%",
          icon: FileText,
          trend: { value: "+6%", direction: "up" },
        },
        {
          title: "AI Suggestions",
          value: "7",
          icon: Sparkles,
          trend: { value: "New", direction: "neutral" },
        },
      ]}
      recentApplications={{
        applications: [],
      }}
      upcomingInterviews={{
        interviews: [],
      }}
      aiSuggestions={{
        suggestions: [],
      }}
      activityTimeline={{
        activities: [],
      }}
      quickActions={{
        actions: [],
      }}
    />
  );
}