import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Show the wordmark next to the mark. Off in the collapsed sidebar. */
  withWordmark?: boolean;
}

/**
 * The product mark: a simple angled monogram rendered in the accent
 * color. Kept as one component so the brand symbol is defined in
 * exactly one place, ready to be swapped for a real logo asset later.
 */
export function Logo({ className, withWordmark = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="22" height="22" rx="6" className="fill-accent" />
        <path
          d="M7 15.5L11 6.5L15 15.5"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withWordmark && (
        <span className="text-sm font-semibold tracking-tight text-primary">
          Project Buddy
        </span>
      )}
    </div>
  );
}