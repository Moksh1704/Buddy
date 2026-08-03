import { useState } from "react";
import ResumeHeader from "../components/resume/ResumeHeader";
import ResumePreview from "../components/resume/ResumePreview";
import ResumeHistory from "../components/resume/ResumeHistory";
import type {
  ResumeActionId,
  ResumeAction,
  ResumeFile,
  ResumeSummaryData,
  ResumeInsight,
  ResumeVersion,
  ResumePreviewData,
} from "../types/resume";

const MOCK_FILE: ResumeFile = {
  id: "res_001",
  fileName: "Mok_Resume_2026.pdf",
  fileType: "pdf",
  sizeKB: 184,
  uploadedAt: "2026-07-28T10:15:00Z",
  status: "ready",
};

const MOCK_SUMMARY: ResumeSummaryData = {
  overallScore: 82,
  atsScore: 76,
  lastUpdated: "2026-07-28T10:16:00Z",
  wordCount: 612,
  sectionsDetected: 5,
  targetRole: "AI Engineer",
  categories: [
    { id: "ats", label: "ATS Compatibility", score: 76 },
    { id: "impact", label: "Impact & Metrics", score: 68 },
    { id: "formatting", label: "Formatting", score: 91 },
    { id: "keywords", label: "Keyword Match", score: 84 },
  ],
};

const MOCK_ACTIONS: ResumeAction[] = [
  { id: "improve-with-ai", label: "Improve with AI", description: "Get AI-suggested rewrites", variant: "primary" },
  { id: "tailor-to-job", label: "Tailor to Job", description: "Match resume to a job description", variant: "secondary" },
  { id: "download-pdf", label: "Download PDF", description: "Export as PDF", variant: "ghost" },
  { id: "download-docx", label: "Download DOCX", description: "Export as Word document", variant: "ghost" },
  { id: "share-link", label: "Share Link", description: "Get a shareable review link", variant: "ghost" },
  { id: "upload-new", label: "Upload New", description: "Replace the current resume", variant: "ghost" },
];

const MOCK_INSIGHTS: ResumeInsight[] = [
  {
    id: "ins_1",
    type: "strength",
    title: "Strong technical keyword coverage",
    description: "Your resume matches 84% of keywords commonly found in AI Engineer postings.",
    section: "Skills",
  },
  {
    id: "ins_2",
    type: "warning",
    title: "Missing quantified impact",
    description: "3 of 5 experience bullets don't include a measurable result. Add numbers where possible.",
    section: "Experience",
  },
  {
    id: "ins_3",
    type: "suggestion",
    title: "Add a professional summary",
    description: "A 2-3 line summary at the top helps recruiters and ATS parsers quickly place your profile.",
  },
  {
    id: "ins_4",
    type: "suggestion",
    title: "Trim bullet length",
    description: "Several bullets exceed 2 lines. Aim for single-line bullets for easier scanning.",
    section: "Experience",
  },
];

const MOCK_HISTORY: ResumeVersion[] = [
  { id: "v3", versionLabel: "v3", createdAt: "2026-07-28T10:15:00Z", changeSummary: "Added AI Engineer keywords", isActive: true },
  { id: "v2", versionLabel: "v2", createdAt: "2026-07-10T09:00:00Z", changeSummary: "Rewrote experience bullets with metrics", isActive: false },
  { id: "v1", versionLabel: "v1", createdAt: "2026-06-02T14:30:00Z", changeSummary: "Initial upload", isActive: false },
];

const MOCK_PREVIEW: ResumePreviewData = {
  fileName: "Mok_Resume_2026.pdf",
  candidateName: "Mok",
  headline: "AI Engineer · Full-Stack Developer",
  sections: [
    {
      id: "sec_exp",
      title: "Experience",
      order: 1,
      content: [
        "AI Engineer & Full-Stack Developer — Freelance / Independent Projects",
        "Built RAG-based banking news intelligence system with FastAPI backend",
        "Developed campus social platform (UniVerse) as a multi-repo full-stack system",
      ],
    },
    {
      id: "sec_edu",
      title: "Education",
      order: 2,
      content: ["B.Tech, Computer Science — Andhra University College of Engineering, 2026 (CGPA 8.70)"],
    },
    {
      id: "sec_skills",
      title: "Skills",
      order: 3,
      content: ["Python, FastAPI, React Native, RAG systems, TypeScript, PostgreSQL"],
    },
  ],
};

export default function ResumePage() {
  const [file] = useState<ResumeFile | null>(MOCK_FILE);
  const [summary] = useState<ResumeSummaryData | null>(MOCK_SUMMARY);
  const [actions] = useState<ResumeAction[]>(MOCK_ACTIONS);
  const [insights] = useState<ResumeInsight[]>(MOCK_INSIGHTS);
  const [history] = useState<ResumeVersion[]>(MOCK_HISTORY);
  const [preview] = useState<ResumePreviewData | null>(MOCK_PREVIEW);

  const handleUploadClick = () => {};
  const handleReplaceClick = () => {};
  const handleAction = (_id: ResumeActionId) => {};
  const handleSelectVersion = (_id: string) => {};

  void insights;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-8">
        <ResumeHeader
          file={file}
          summary={summary}
          actions={actions}
          onAction={handleAction}
          onUploadClick={handleUploadClick}
          onReplaceClick={handleReplaceClick}
        />

        <ResumePreview preview={preview} />

        <ResumeHistory history={history} onSelectVersion={handleSelectVersion} />
      </div>
    </div>
  );
}