// src/app/routes.tsx

import { useRoutes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardPage } from "@/pages/DashboardPage";
import { JobsPage } from "@/pages/JobsPage";
import ResumePage from "@/pages/ResumePage";
import JobMatchPage from "@/pages/JobMatchPage";
import JobTrackerPage from "@/pages/JobTrackerPage";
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

        // Completed Pages
        { path: "jobs", element: <JobsPage /> },
        { path: "resume", element: <ResumePage /> },
        { path: "job-match", element: <JobMatchPage /> },
        { path: "job-match/:jobId", element: <JobMatchPage /> },
        { path: "job-tracker", element: <JobTrackerPage /> },
        { path: "job-tracker/:applicationId", element: <JobTrackerPage /> },
        { path: "profile", element: <PlaceholderPage title="Profile" /> },
        { path: "settings", element: <PlaceholderPage title="Settings" /> },

        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ]);
}