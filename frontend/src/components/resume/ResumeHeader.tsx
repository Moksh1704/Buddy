import { useState } from "react";
import {
  Target,
  MoreVertical,
  Download,
  RefreshCw,
  Trash2,
  UploadCloud,
  Loader2,
} from "lucide-react";
import type { ResumeFile, ResumeSummaryData } from "../../types/resume";

interface ResumeHeaderProps {
  file: ResumeFile | null;
  summary: ResumeSummaryData | null;
  onUploadClick: () => void;
  onReplaceClick: () => void;
  onDownloadClick: () => void;
  onDeleteClick: () => void;
}

/**
 * V1 resume header. Only exposes actions with a working backend:
 * Replace, Download, Delete (plus Upload in the empty state). No
 * placeholder/no-op buttons for unbuilt features (AI rewrite,
 * job-tailoring, DOCX export, share link).
 */
export default function ResumeHeader({
  file,
  summary,
  onUploadClick,
  onReplaceClick,
  onDownloadClick,
  onDeleteClick,
}: ResumeHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const eyebrow = (
    <p className="text-[11px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
      Resume Studio
    </p>
  );

  if (!file) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onUploadClick}
        onKeyDown={(e) => e.key === "Enter" && onUploadClick()}
        className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-6 text-left transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/60"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-zinc-100 p-2.5 dark:bg-zinc-800">
            <UploadCloud className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            {eyebrow}
            <p className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Upload your resume to get started
            </p>
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">PDF, up to 10MB</p>
          </div>
        </div>
      </div>
    );
  }

  if (file.status === "uploading" || file.status === "processing") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-6 py-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
        <div>
          {eyebrow}
          <p className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {file.status === "uploading" ? "Uploading resume…" : "Analyzing resume…"}
          </p>
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{file.fileName}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {eyebrow}
          <h1 className="mt-1 text-base font-semibold text-zinc-900 dark:text-zinc-100">{file.fileName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <span>Updated {new Date(file.uploadedAt).toLocaleDateString()}</span>
            {summary?.targetRole && (
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                <Target className="h-3 w-3" />
                {summary.targetRole}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onDownloadClick}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            Download Resume
          </button>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More actions"
              aria-expanded={menuOpen}
              className="flex items-center justify-center rounded-lg border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/60"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onReplaceClick();
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-500" />
                    Replace Resume
                  </button>

                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteClick();
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Resume
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}