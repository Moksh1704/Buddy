import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, ChevronRight, ChevronDown, Sparkles } from "lucide-react";

export interface PlanTask {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  estimatedMinutes?: number;
  priority: "high" | "medium" | "low";
}

export interface TodaysPlanProps {
  tasks: PlanTask[];
  nextRecommendation?: string;
  /** Optional. Called after a task's completion state changes locally. */
  onToggleTask?: (id: string) => void;
  /** Optional. Called after a task is expanded/selected locally. */
  onTaskClick?: (id: string) => void;
}

const priorityStyles: Record<PlanTask["priority"], string> = {
  high: "text-red-600 dark:text-red-400",
  medium: "text-amber-600 dark:text-amber-400",
  low: "text-blue-600 dark:text-blue-400",
};

const priorityLabels: Record<PlanTask["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

const priorityRank: Record<PlanTask["priority"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0 mins";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} hr${hours === 1 ? "" : "s"}`);
  if (minutes > 0) parts.push(`${minutes} min${minutes === 1 ? "" : "s"}`);
  return parts.join(" ") || "0 mins";
}

/** Picks the single task to lead with: the highest-priority incomplete task. */
function getPrimaryTask(tasks: PlanTask[]): PlanTask | undefined {
  const incomplete = tasks.filter((task) => !task.completed);
  if (incomplete.length === 0) return undefined;
  return [...incomplete].sort(
    (a, b) => priorityRank[a.priority] - priorityRank[b.priority],
  )[0];
}

function TaskDetailPanel({ task }: { task: PlanTask }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <div className="mt-2 flex flex-col gap-1.5 rounded-lg bg-background px-3 py-2.5 text-xs text-muted-foreground">
        {task.description && <p>{task.description}</p>}
        <div className="flex items-center gap-2">
          <span className={priorityStyles[task.priority]}>
            {priorityLabels[task.priority]} priority
          </span>
          {typeof task.estimatedMinutes === "number" && (
            <>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {formatMinutes(task.estimatedMinutes)}
              </span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function TodaysPlan({
  tasks: tasksProp,
  nextRecommendation,
  onToggleTask,
  onTaskClick,
}: TodaysPlanProps) {
  // TODO(backend): local state is the source of truth for completion once
  // mounted. When Dashboard.tsx integrates real/mock data ownership, this
  // may need to become a fully controlled component instead.
  const [tasks, setTasks] = useState<PlanTask[]>(tasksProp);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  const progressPercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const remainingFocusMinutes = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed)
        .reduce((sum, task) => sum + (task.estimatedMinutes ?? 0), 0),
    [tasks],
  );

  const primaryTask = useMemo(() => getPrimaryTask(tasks), [tasks]);
  const secondaryTasks = useMemo(
    () => tasks.filter((task) => task.id !== primaryTask?.id),
    [tasks, primaryTask],
  );

  function handleToggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
    onToggleTask?.(id);
  }

  function handleTaskClick(id: string) {
    setExpandedTaskId((prev) => (prev === id ? null : id));
    onTaskClick?.(id);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-label="Your next move"
      className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Your Next Move
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what will move the needle today.
          </p>
        </div>

        <div className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground">
          {completedCount} of {tasks.length} completed
        </div>
      </div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
        className="mt-5"
      >
        <div
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={tasks.length}
          aria-label="Today's plan completion"
          className="h-1.5 w-full overflow-hidden rounded-full bg-background"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
          />
        </div>
      </motion.div>

      {/* Primary task — the one thing */}
      {primaryTask ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
          whileHover={{ y: -1 }}
          className="mt-5 rounded-xl border border-indigo-600/30 bg-indigo-600/[0.04] p-4 dark:border-indigo-400/30 dark:bg-indigo-400/[0.06]"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            Next Up
          </span>

          <div className="mt-1.5 flex items-start gap-3">
            <button
              type="button"
              role="checkbox"
              aria-checked={primaryTask.completed}
              aria-label={
                primaryTask.completed
                  ? `Mark "${primaryTask.title}" as not completed`
                  : `Mark "${primaryTask.title}" as completed`
              }
              onClick={() => handleToggleTask(primaryTask.id)}
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-indigo-600/50 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:border-indigo-400/50"
            />

            <div className="flex-1">
              <button
                type="button"
                aria-expanded={expandedTaskId === primaryTask.id}
                aria-controls={`task-detail-${primaryTask.id}`}
                onClick={() => handleTaskClick(primaryTask.id)}
                className="w-full text-left focus-visible:outline-none"
              >
                <p className="text-base font-semibold text-foreground">
                  {primaryTask.title}
                </p>
                {primaryTask.description && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {primaryTask.description}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 text-xs">
                  <span className={priorityStyles[primaryTask.priority]}>
                    {priorityLabels[primaryTask.priority]} priority
                  </span>
                  {typeof primaryTask.estimatedMinutes === "number" && (
                    <>
                      <span className="text-muted-foreground" aria-hidden="true">
                        •
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatMinutes(primaryTask.estimatedMinutes)}
                      </span>
                    </>
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {expandedTaskId === primaryTask.id && (
                  <div id={`task-detail-${primaryTask.id}`}>
                    <TaskDetailPanel task={primaryTask} />
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
          className="mt-5 rounded-xl border border-indigo-600/30 bg-indigo-600/[0.04] p-4 dark:border-indigo-400/30 dark:bg-indigo-400/[0.06]"
        >
          <p className="text-sm font-medium text-foreground">
            You&apos;re all caught up for today.
          </p>
        </motion.div>
      )}

      {/* Secondary tasks — quiet list */}
      {secondaryTasks.length > 0 && (
        <ul className="mt-3 flex flex-col divide-y divide-border" role="list">
          <AnimatePresence initial={false}>
            {secondaryTasks.map((task, index) => {
              const isCompleted = task.completed;
              const isExpanded = expandedTaskId === task.id;

              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: isCompleted ? 0.5 : 0.85, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.03,
                    ease: "easeOut",
                  }}
                  whileHover={{ opacity: 1 }}
                  className="group flex flex-col py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isCompleted}
                      aria-label={
                        isCompleted
                          ? `Mark "${task.title}" as not completed`
                          : `Mark "${task.title}" as completed`
                      }
                      onClick={() => handleToggleTask(task.id)}
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-checked:bg-foreground aria-checked:border-foreground"
                    >
                      {isCompleted && (
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`task-detail-${task.id}`}
                      onClick={() => handleTaskClick(task.id)}
                      className="flex flex-1 items-center justify-between gap-3 text-left focus-visible:outline-none"
                    >
                      <p
                        className={`truncate text-sm text-foreground ${
                          isCompleted ? "line-through" : ""
                        }`}
                      >
                        {task.title}
                      </p>
                      {isExpanded ? (
                        <ChevronDown
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <div id={`task-detail-${task.id}`} className="pl-7">
                        <TaskDetailPanel task={task} />
                      </div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {/* Bottom summary */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
        className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Estimated Focus Time</span>
          <span className="text-sm font-medium text-foreground">
            {formatMinutes(remainingFocusMinutes)}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:justify-end">
          <Sparkles className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Next:</span>
          <span className="text-sm font-medium text-foreground">
            {nextRecommendation ??
              "Complete your Backend applications before practising DSA."}
          </span>
        </div>
      </motion.div>
    </motion.section>
  );
}