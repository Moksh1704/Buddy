import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";

const PROFILE_NAME = "Guest User";

/** Avatar dropdown. Links to the two account routes that already exist. */
export function ProfileMenu() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function handleNavigate(href: string) {
    setOpen(false);
    navigate(href);
  }

  return (
    <div ref={containerRef} className="relative ml-1.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-base"
      >
        <Avatar name={PROFILE_NAME} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
        >
          <div className="border-b border-border px-3.5 py-2.5">
            <p className="truncate text-sm font-medium text-primary">{PROFILE_NAME}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleNavigate("/profile")}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-primary hover:bg-surface-2"
          >
            <User className="h-4 w-4 text-secondary" aria-hidden="true" />
            Profile
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleNavigate("/settings")}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-primary hover:bg-surface-2"
          >
            <Settings className="h-4 w-4 text-secondary" aria-hidden="true" />
            Settings
          </button>
        </div>
      )}
    </div>
  );
}