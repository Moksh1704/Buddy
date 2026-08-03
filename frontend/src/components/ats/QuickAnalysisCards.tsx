// src/components/ats/QuickAnalysisCards.tsx

interface QuickAnalysisCardsProps {
  missingKeywords: string[];
  weakSections: string[];
  strongSections: string[];
  visibleKeywordCount?: number;
}

export function QuickAnalysisCards({
  missingKeywords,
  weakSections,
  strongSections,
  visibleKeywordCount = 5,
}: QuickAnalysisCardsProps) {
  const visibleKeywords = missingKeywords.slice(0, visibleKeywordCount);
  const remainingCount = missingKeywords.length - visibleKeywords.length;

  return (
    <section className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
      <div className="bg-card px-5 py-4">
        <h3 className="text-xs font-medium text-muted-foreground">Missing Keywords</h3>
        <ul className="mt-2.5 space-y-1 text-sm text-foreground">
          {visibleKeywords.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
        {remainingCount > 0 && (
          <p className="mt-1.5 text-xs text-muted-foreground">+{remainingCount} more</p>
        )}
      </div>

      <div className="bg-card px-5 py-4">
        <h3 className="text-xs font-medium text-muted-foreground">Weak Sections</h3>
        <ul className="mt-2.5 space-y-1 text-sm text-foreground">
          {weakSections.map((section) => (
            <li key={section}>{section}</li>
          ))}
        </ul>
      </div>

      <div className="bg-card px-5 py-4">
        <h3 className="text-xs font-medium text-muted-foreground">Strong Sections</h3>
        <ul className="mt-2.5 space-y-1 text-sm text-foreground">
          {strongSections.map((section) => (
            <li key={section}>{section}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}