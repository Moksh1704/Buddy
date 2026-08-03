import { FileSearch } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = "No jobs found",
  description = "Try adjusting your search or filters to discover more opportunities.",
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const showAction = Boolean(actionLabel && onAction);

  return (
    <section
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-border bg-card px-6 py-16 text-center shadow-sm animate-[empty-state-fade-in_0.5s_ease-out]"
    >
      <style>{`
        @keyframes empty-state-fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes empty-state-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted animate-[empty-state-float_3s_ease-in-out_infinite]">
        <FileSearch className="h-9 w-9 text-muted-foreground" aria-hidden="true" />
      </div>

      <div className="max-w-sm space-y-2">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>

      {showAction && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity duration-200 hover:opacity-90"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}