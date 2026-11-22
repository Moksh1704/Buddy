import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CalendarClock, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { mockApplications } from "@/data/jobTracker/mockApplications";

interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Bell;
}

function buildNotifications(): NotificationItem[] {
  const interviews = mockApplications
    .filter((app) => app.status === "Interview")
    .slice(0, 2)
    .map((app) => ({
      id: `interview-${app.id}`,
      title: `Interview scheduled — ${app.role}`,
      subtitle: app.company,
      icon: CalendarClock,
    }));

  const recentlyApplied = [...mockApplications]
    .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
    .filter((app) => !interviews.some((item) => item.id === `interview-${app.id}`))
    .slice(0, 2)
    .map((app) => ({
      id: `applied-${app.id}`,
      title: `Application submitted — ${app.role}`,
      subtitle: app.company,
      icon: ClipboardCheck,
    }));

  return [...interviews, ...recentlyApplied].slice(0, 4);
}

/**
 * Bell dropdown. Built from the same mock application data the Job
 * Tracker page uses, rather than fabricated placeholder text — there's
 * no notifications backend, so this reflects real (mock) app state.
 */
export function NotificationsDropdown() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const notifications = useMemo(buildNotifications, []);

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

  function handleSelect() {
    setOpen(false);
    navigate("/job-tracker");
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell className="h-[18px] w-[18px]" />
        {notifications.length > 0 && (
          <span
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent"
            aria-hidden="true"
          />
        )}
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-72 overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
        >
          <div className="border-b border-border px-3.5 py-2.5">
            <p className="text-sm font-semibold text-primary">Notifications</p>
          </div>

          {notifications.length === 0 ? (
            <p className="px-3.5 py-6 text-center text-sm text-tertiary">You&apos;re all caught up.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {notifications.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSelect}
                      className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-surface-2"
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-primary">{item.title}</span>
                        <span className="block truncate text-xs text-tertiary">{item.subtitle}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <button
            type="button"
            onClick={handleSelect}
            className="block w-full border-t border-border px-3.5 py-2.5 text-center text-sm font-medium text-accent hover:bg-surface-2"
          >
            View all in Job Tracker
          </button>
        </div>
      )}
    </div>
  );
}