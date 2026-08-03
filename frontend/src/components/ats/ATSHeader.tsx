// src/components/ats/ATSHeader.tsx

import { RefreshCw, ArrowLeft } from "lucide-react";

interface ATSHeaderProps {
  isAnalyzing: boolean;
  onAnalyzeAgain: () => void;
  onBack?: () => void;
}

export function ATSHeader({ isAnalyzing, onAnalyzeAgain, onBack }: ATSHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-background px-6 py-3.5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Resume
      </button>

      <button
        type="button"
        onClick={onAnalyzeAgain}
        disabled={isAnalyzing}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? "animate-spin" : ""}`} />
        {isAnalyzing ? "Analyzing…" : "Analyze Again"}
      </button>
    </header>
  );
}