// src/components/ats/BuddyConversation.tsx

import { Check, ArrowRight } from "lucide-react";

interface BuddyConversationProps {
  strengths: string[];
  weaknesses: string[];
  estimatedScore: number;
  onFixEverything: () => void;
}

export function BuddyConversation({
  strengths,
  weaknesses,
  estimatedScore,
  onFixEverything,
}: BuddyConversationProps) {
  return (
    <section className="mx-auto w-full max-w-2xl px-6 py-10">
      <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Buddy Review
      </h2>

      <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-foreground">
        <p>After reviewing your resume...</p>

        <ul className="space-y-2">
          {strengths.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p>However...</p>

        <ul className="space-y-1.5">
          {weaknesses.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-muted-foreground">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
        <div>
          <p className="text-xs text-muted-foreground">Estimated score after fixes</p>
          <p className="text-lg font-semibold text-foreground">{estimatedScore} / 100</p>
        </div>

        <button
          type="button"
          onClick={onFixEverything}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Fix Everything
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}