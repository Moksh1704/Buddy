import { motion } from "framer-motion";
import {
  Sparkles,
  Tag,
  ArrowUpRight,
  Flame,
  Gauge,
  Feather,
  SparkleIcon,
} from "lucide-react";

/**
 * Small local classname combiner.
 * Avoids assuming a `cn`/`clsx`/`tailwind-merge` utility exists elsewhere in the project.
 */
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type SuggestionPriority = "High" | "Medium" | "Low";

export interface AISuggestion {
  /** Stable unique identifier, used as the React list key. */
  id: string;
  /** Short, actionable headline for the suggestion. */
  title: string;
  /** Supporting detail explaining the suggestion. */
  description: string;
  /** Urgency level, drives badge styling. */
  priority: SuggestionPriority;
  /** Grouping/category label, e.g. "Resume", "Networking", "Interview Prep". */
  category: string;
  /** Optional label for the suggested action button. Defaults to "Take action". */
  actionLabel?: string;
}

export interface AISuggestionsProps {
  /** List of AI-generated suggestions to display. */
  suggestions: AISuggestion[];
  /** Optional heading override. Defaults to "AI Suggestions". */
  title?: string;
  /** Optional additional classes for the outer container. */
  className?: string;
}

interface PriorityStyle {
  badge: string;
  bar: string;
  icon: typeof Flame;
}

const priorityStyles: Record<SuggestionPriority, PriorityStyle> = {
  High: {
    badge: "bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20",
    bar: "bg-rose-400",
    icon: Flame,
  },
  Medium: {
    badge: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20",
    bar: "bg-amber-400",
    icon: Gauge,
  },
  Low: {
    badge: "bg-zinc-800 text-zinc-400 ring-1 ring-inset ring-zinc-700",
    bar: "bg-zinc-600",
    icon: Feather,
  },
};

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" as const },
  },
};

function EmptyState() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-zinc-800 bg-zinc-900 px-6 py-12 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800">
        <SparkleIcon className="h-5 w-5 text-zinc-400" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-zinc-300">
          You&apos;re all caught up
        </p>
        <p className="text-sm text-zinc-500">
          New AI suggestions will appear here as they become available.
        </p>
      </div>
    </div>
  );
}

interface SuggestionCardProps {
  suggestion: AISuggestion;
}

function SuggestionCard({ suggestion }: SuggestionCardProps) {
  const style = priorityStyles[suggestion.priority];
  const PriorityIcon = style.icon;

  return (
    <motion.li
      variants={itemVariants}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="group relative flex overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition-colors duration-200 hover:bg-zinc-800/50"
    >
      <span
        aria-hidden="true"
        className={cn("w-1 shrink-0", style.bar)}
      />

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-zinc-50">
            {suggestion.title}
          </h3>
          <span
            className={cn(
              "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
              style.badge
            )}
          >
            <PriorityIcon className="h-3 w-3" aria-hidden="true" />
            {suggestion.priority}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-zinc-300">
          {suggestion.description}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            {suggestion.category}
          </span>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 transition-colors duration-150 hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-100 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
          >
            {suggestion.actionLabel ?? "Take action"}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}

export function AISuggestions({
  suggestions,
  title = "AI Suggestions",
  className,
}: AISuggestionsProps) {
  const hasSuggestions = suggestions.length > 0;

  return (
    <section
      aria-labelledby="ai-suggestions-heading"
      className={cn(
        "rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          <h2
            id="ai-suggestions-heading"
            className="text-base font-semibold text-zinc-50"
          >
            {title}
          </h2>
        </div>
        {hasSuggestions && (
          <span className="text-xs font-medium text-zinc-500">
            {suggestions.length}{" "}
            {suggestions.length === 1 ? "suggestion" : "suggestions"}
          </span>
        )}
      </div>

      {hasSuggestions ? (
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-3"
        >
          {suggestions.map((suggestion) => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} />
          ))}
        </motion.ul>
      ) : (
        <EmptyState />
      )}
    </section>
  );
}