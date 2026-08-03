import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import type { Application } from "@/types/jobTracker";

interface NotesModalProps {
  open: boolean;
  application: Application | null;
  onClose: () => void;
  onSave: (applicationId: string, notes: string) => void;
}

export function NotesModal({ open, application, onClose, onSave }: NotesModalProps) {
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open || !application) return;
    setNotes(application.notes);
  }, [open, application]);

  if (!application) return null;

  const handleSave = () => {
    onSave(application.id, notes);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notes-modal-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="relative flex w-full max-w-md flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 id="notes-modal-title" className="text-lg font-semibold text-foreground">
                  Add Notes
                </h2>
                <p className="text-sm text-muted-foreground">
                  {application.company} · {application.role}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-5">
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={6}
                autoFocus
                className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Add any notes about this application..."
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Save Notes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}