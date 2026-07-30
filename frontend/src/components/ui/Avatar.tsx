import { cn } from "@/lib/utils";

interface AvatarProps {
  name: string;
  size?: "sm" | "md";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return initials.join("") || "?";
}

const sizeStyles = {
  sm: "h-7 w-7 text-xs",
  md: "h-8 w-8 text-sm",
};

/**
 * Initials-based avatar. No image dependency, so it renders correctly
 * before any user/profile API exists — swap in an <img> fallback
 * once the backend exposes an avatar URL, without changing call sites.
 */
export function Avatar({ name, size = "md", className }: AvatarProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-accent-muted text-accent font-medium select-none",
        sizeStyles[size],
        className,
      )}
      role="img"
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
