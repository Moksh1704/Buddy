// src/components/ats/StickyFooter.tsx

import { TrendingUp } from "lucide-react";

interface StickyFooterProps {
  estimatedScore: number;
  onGenerateResume: () => void;
}

export function StickyFooter({ estimatedScore, onGenerateResume }: StickyFooterProps) {
  return (
    <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-border bg-background/95 px-6 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
        <span className="text-sm text-muted-foreground">
          Estimated ATS after improvements
        </span>
        <span className="text-sm font-semibold text-foreground">{estimatedScore} / 100</span>
      </div>

      <button
        type="button"
        onClick={onGenerateResume}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Generate Resume
      </button>
    </div>
  );
}