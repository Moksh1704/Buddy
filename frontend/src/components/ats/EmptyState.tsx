// src/components/ats/EmptyState.tsx

import { ScanSearch } from "lucide-react";

interface EmptyStateProps {
  onUploadResume: () => void;
}

export function EmptyState({ onUploadResume }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <ScanSearch className="h-5 w-5 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">No resume analyzed yet</p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Upload a resume from the Resume page to run an ATS analysis for a specific job role.
        </p>
      </div>
      <button
        type="button"
        onClick={onUploadResume}
        className="mt-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Go to Resume
      </button>
    </div>
  );
}