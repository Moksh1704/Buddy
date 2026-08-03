import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ResumeVersion } from "../../types/resume";

interface ResumeHistoryProps {
  history: ResumeVersion[];
  onSelectVersion: (id: string) => void;
}

export default function ResumeHistory({ history, onSelectVersion }: ResumeHistoryProps) {
  const [open, setOpen] = useState(false);

  if (history.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white px-6 py-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">No saved versions yet.</p>
      </div>
    );
  }

  const current = history.find((v) => v.isActive) ?? history[0];
  const previous = history.filter((v) => v.id !== current.id);

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Version History</span>
        <ChevronDown
          className={`h-4 w-4 text-zinc-500 transition-transform dark:text-zinc-500 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <button
        onClick={() => onSelectVersion(current.id)}
        className="mt-3 flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
      >
        <div>
          <p className="text-sm text-zinc-900 dark:text-zinc-100">Current Resume</p>
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{current.changeSummary}</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          {current.versionLabel}
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
            Active
          </span>
        </span>
      </button>

      {open && previous.length > 0 && (
        <div className="mt-2 flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
          {previous.map((version) => (
            <button
              key={version.id}
              onClick={() => onSelectVersion(version.id)}
              className="flex items-center justify-between px-2 py-2.5 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
            >
              <div>
                <p className="text-sm text-zinc-900 dark:text-zinc-100">{version.versionLabel}</p>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{version.changeSummary}</p>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-500">
                {new Date(version.createdAt).toLocaleDateString()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}