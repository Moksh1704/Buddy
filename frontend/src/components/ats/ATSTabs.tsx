// src/components/ats/ATSTabs.tsx

import type { ATSTabDefinition, ATSTabId } from "@/types/ats";

interface ATSTabsProps {
  activeTab: ATSTabId;
  onChange: (tab: ATSTabId) => void;
}

const TABS: ATSTabDefinition[] = [
  { id: "buddy-review", label: "Buddy Review" },
  { id: "keywords", label: "Skills & Keywords" },
  { id: "structure", label: "Resume Structure" },
  { id: "content-quality", label: "Content Quality" },
  { id: "ai-improvements", label: "AI Improvements" },
];

export function ATSTabs({ activeTab, onChange }: ATSTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="ATS analysis sections"
      className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export { TABS as ATS_TAB_DEFINITIONS };