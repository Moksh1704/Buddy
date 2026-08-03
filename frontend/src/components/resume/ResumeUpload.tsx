// components/resume/ResumeUpload.tsx
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import type { ResumeFile } from "../../types/resume";

interface ResumeUploadProps {
  file: ResumeFile | null;
  onUploadClick: () => void;
  onReplaceClick: () => void;
}

/**
 * Handles the empty / uploading / uploaded states for the resume file itself.
 * Purely presentational — all state transitions are driven by props from ResumePage.
 */
export default function ResumeUpload({ file, onUploadClick, onReplaceClick }: ResumeUploadProps) {
  if (!file) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onUploadClick}
        onKeyDown={(e) => e.key === "Enter" && onUploadClick()}
        className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-14 text-center transition hover:border-violet-500/60 hover:bg-zinc-900/70 cursor-pointer"
      >
        <div className="rounded-full bg-violet-500/10 p-3">
          <UploadCloud className="h-6 w-6 text-violet-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-100">Upload your resume</p>
          <p className="mt-1 text-xs text-zinc-500">PDF or DOCX, up to 10MB</p>
        </div>
      </div>
    );
  }

  if (file.status === "uploading" || file.status === "processing") {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-6 py-8">
        <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
        <div>
          <p className="text-sm font-medium text-zinc-100">
            {file.status === "uploading" ? "Uploading resume…" : "Analyzing resume…"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">{file.fileName}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-violet-500/10 p-2.5">
          <FileText className="h-5 w-5 text-violet-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-100">{file.fileName}</p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {file.sizeKB} KB · Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <button
        onClick={onReplaceClick}
        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
      >
        Replace
      </button>
    </div>
  );
}