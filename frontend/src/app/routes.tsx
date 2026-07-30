import { useRoutes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

/**
 * The single route table for the app. Every URL-to-component mapping
 * lives here — pages and layout stay decoupled from routing concerns,
 * and adding a page later means adding one entry, not touching the
 * layout or nav components.
 *
 * Routes below mirror config/navigation.ts one-to-one. As each
 * Project Buddy feature is built, swap its PlaceholderPage entry for
 * the real page component — nothing else in this file changes.
 */
export function AppRoutes() {
  return useRoutes([
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: "jobs", element: <PlaceholderPage title="Jobs" /> },
        { path: "resume", element: <PlaceholderPage title="Resume" /> },
        { path: "ats-analysis", element: <PlaceholderPage title="ATS Analysis" /> },
        {
          path: "ai-resume-builder",
          element: <PlaceholderPage title="AI Resume Builder" />,
        },
        { path: "interview-prep", element: <PlaceholderPage title="Interview Prep" /> },
        { path: "job-tracker", element: <PlaceholderPage title="Job Tracker" /> },
        { path: "profile", element: <PlaceholderPage title="Profile" /> },
        { path: "settings", element: <PlaceholderPage title="Settings" /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ]);
}