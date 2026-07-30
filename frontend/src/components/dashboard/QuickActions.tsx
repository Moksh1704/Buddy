import { motion } from "framer-motion";
import { ChevronRight, type LucideIcon } from "lucide-react";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type QuickActionColor =
  | "blue"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "slate";

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: QuickActionColor;
  disabled?: boolean;
}

export interface QuickActionsProps {
  actions: QuickAction[];
  title?: string;
  className?: string;
}

interface ColorStyle {
  iconBg: string;
  iconText: string;
  ring: string;
}

const colorStyles: Record<QuickActionColor, ColorStyle> = {
  blue: {
    iconBg: "bg-blue-500/10",
    iconText: "text-blue-400",
    ring: "group-hover:ring-blue-500/30",
  },
  violet: {
    iconBg: "bg-violet-500/10",
    iconText: "text-violet-400",
    ring: "group-hover:ring-violet-500/30",
  },
  emerald: {
    iconBg: "bg-emerald-500/10",
    iconText: "text-emerald-400",
    ring: "group-hover:ring-emerald-500/30",
  },
  amber: {
    iconBg: "bg-amber-500/10",
    iconText: "text-amber-400",
    ring: "group-hover:ring-amber-500/30",
  },
  rose: {
    iconBg: "bg-rose-500/10",
    iconText: "text-rose-400",
    ring: "group-hover:ring-rose-500/30",
  },
  slate: {
    iconBg: "bg-zinc-800",
    iconText: "text-zinc-400",
    ring: "group-hover:ring-zinc-700",
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" as const },
  },
};

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

interface QuickActionCardProps {
  action: QuickAction;
}

function QuickActionCard({ action }: QuickActionCardProps) {
  const { title, description, icon: Icon, color, disabled } = action;
  const style = colorStyles[color];

  return (
    <motion.button
      type="button"
      variants={cardVariants}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -3 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      aria-disabled={disabled}
      className={cn(
        "group relative flex flex-col items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-left ring-1 ring-transparent transition-all duration-200 sm:p-5",
        disabled
          ? "cursor-not-allowed opacity-50"
          : cn(
              "cursor-pointer hover:bg-zinc-800/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-100 focus-visible:ring-offset-zinc-900",
              style.ring
            )
      )}
    >
      <div className="flex w-full items-start justify-between">
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            style.iconBg
          )}
          aria-hidden="true"
        >
          <Icon className={cn("h-5 w-5", style.iconText)} />
        </span>
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-zinc-600 transition-transform duration-200",
            !disabled && "group-hover:translate-x-0.5 group-hover:text-zinc-400"
          )}
          aria-hidden="true"
        />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-zinc-50">{title}</h3>
        <p className="text-xs leading-relaxed text-zinc-500">{description}</p>
      </div>

      {disabled && (
        <span className="absolute right-3 top-3 rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
          Unavailable
        </span>
      )}
    </motion.button>
  );
}

export function QuickActions({
  actions,
  title = "Quick Actions",
  className,
}: QuickActionsProps) {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className={cn(
        "rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="quick-actions-heading"
          className="text-base font-semibold text-zinc-50"
        >
          {title}
        </h2>
      </div>

      <motion.div
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        role="list"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {actions.map((action) => (
          <div role="listitem" key={action.id}>
            <QuickActionCard action={action} />
          </div>
        ))}
      </motion.div>
    </section>
  );
}