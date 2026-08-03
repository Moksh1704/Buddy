// components/resume/ResumeActions.tsx
import { Sparkles, Target, Download, FileDown, Share2, Upload } from "lucide-react";
import type { ResumeAction, ResumeActionId } from "../../types/resume";

interface ResumeActionsProps {
  actions: ResumeAction[];
  onAction: (id: ResumeActionId) => void;
}

const ICONS: Record<ResumeActionId, React.ComponentType<{ className?: string }>> = {
  "upload-new": Upload,
  "tailor-to-job": Target,
  "improve-with-ai": Sparkles,
  "download-pdf": Download,
  "download-docx": FileDown,
  "share-link": Share2,
};

const VARIANT_CLASSES: Record<ResumeAction["variant"], string> = {
  primary: "bg-violet-600 text-white hover:bg-violet-500",
  secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
  ghost: "border border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white",
};

/** Row of quick actions available for the current resume. */
export default function ResumeActions({ actions, onAction }: ResumeActionsProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {actions.map((action) => {
        const Icon = ICONS[action.id];
        return (
          <button
            key={action.id}
            disabled={action.disabled}
            onClick={() => onAction(action.id)}
            title={action.description}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASSES[action.variant]}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {action.label}
          </button>
        );
      })}
    </div>
  );
}