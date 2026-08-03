// src/components/ats/ImprovePanel.tsx

import { X, Check } from "lucide-react";
import type { AIImprovement } from "@/types/ats";

interface ImprovePanelProps {
  open: boolean;
  improvements: AIImprovement[];
  estimatedScore: number;
  onGenerate: () => void;
  onCancel: () => void;
}

export function ImprovePanel({
  open,
  improvements,
  estimatedScore,
  onGenerate,
  onCancel,
}: ImprovePanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onCancel}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
      />

      <aside className="relative flex h-full w-full max-w-sm flex-col border-l border-border bg-background shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-medium text-foreground">Buddy AI</h2>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <p className="text-sm leading-relaxed text-foreground">I'll improve your resume.</p>

          <h3 className="mt-5 text-xs font-medium text-muted-foreground">
            Planned improvements
          </h3>
          <ul className="mt-2.5 space-y-2">
            {improvements.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-sm text-foreground">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600 dark:text-green-400" />
                <span>{item.title}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">Estimated ATS Score</p>
            <p className="text-lg font-semibold text-foreground">{estimatedScore} / 100</p>
          </div>
        </div>

        <div className="flex gap-2 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onGenerate}
            className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Generate Improved Resume
          </button>
        </div>
      </aside>
    </div>
  );
}