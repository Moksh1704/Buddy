import { Heart } from "lucide-react";

export type JobsTab = "all" | "saved";

interface JobsTabsProps {
  activeTab: JobsTab;
  savedCount: number;
  onTabChange: (tab: JobsTab) => void;
}

/** All Jobs / Saved Jobs segmented tabs for the Jobs page. */
export function JobsTabs({ activeTab, savedCount, onTabChange }: JobsTabsProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onTabChange("all")}
        aria-pressed={activeTab === "all"}
        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-foreground/10 ${
          activeTab === "all"
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        All Jobs
      </button>
      <button
        type="button"
        onClick={() => onTabChange("saved")}
        aria-pressed={activeTab === "saved"}
        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-foreground/10 ${
          activeTab === "saved"
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Heart
          className={`h-3.5 w-3.5 ${activeTab === "saved" ? "fill-current" : ""}`}
          aria-hidden="true"
        />
        Saved Jobs{savedCount > 0 ? ` (${savedCount})` : ""}
      </button>
    </div>
  );
}