import { useEffect, useRef, useState } from "react";
import {
  CalendarPlus,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  StickyNote,
  Trash2,
} from "lucide-react";

import type { Application } from "@/types/jobTracker";

interface ActionsMenuProps {
  application: Application;
  onEdit: (application: Application) => void;
  onChangeStatus: (application: Application) => void;
  onAddInterview: (application: Application) => void;
  onAddNotes: (application: Application) => void;
  onDelete: (application: Application) => void;
}

export function ActionsMenu({
  application,
  onEdit,
  onChangeStatus,
  onAddInterview,
  onAddNotes,
  onDelete,
}: ActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const runAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  const items: { label: string; icon: typeof Pencil; onSelect: () => void; danger?: boolean }[] = [
    { label: "Edit Application", icon: Pencil, onSelect: () => onEdit(application) },
    { label: "Change Status", icon: RefreshCw, onSelect: () => onChangeStatus(application) },
    { label: "Add Interview", icon: CalendarPlus, onSelect: () => onAddInterview(application) },
    { label: "Add Notes", icon: StickyNote, onSelect: () => onAddNotes(application) },
    {
      label: "Open Job URL",
      icon: ExternalLink,
      onSelect: () => {
        if (application.jobUrl) window.open(application.jobUrl, "_blank", "noreferrer");
      },
    },
    {
      label: "Delete Application",
      icon: Trash2,
      onSelect: () => onDelete(application),
      danger: true,
    },
  ];

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Application actions"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-10 mt-1 w-48 overflow-hidden rounded-lg border border-border bg-card shadow-sm"
        >
          {items.map(({ label, icon: Icon, onSelect, danger }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => runAction(onSelect)}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-muted ${
                danger ? "text-red-500" : "text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}