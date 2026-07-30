import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface BuddyChatContextValue {
  isOpen: boolean;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
}

const BuddyChatContext = createContext<BuddyChatContextValue | undefined>(undefined);

/**
 * Drives the open/closed state of the Buddy AI chat drawer so any
 * component in the tree (Hero, BuddyCoach, a future header trigger,
 * etc.) can open it without prop-drilling.
 *
 * TODO(backend): message history, sending, and mock AI responses are
 * intentionally NOT modeled here — that belongs to the drawer's own
 * component (not yet built) and will likely need its own local state
 * or a small extension to this context once that component exists.
 */
export function BuddyChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<BuddyChatContextValue>(
    () => ({
      isOpen,
      openChat: () => setIsOpen(true),
      closeChat: () => setIsOpen(false),
      toggleChat: () => setIsOpen((prev) => !prev),
    }),
    [isOpen],
  );

  return <BuddyChatContext.Provider value={value}>{children}</BuddyChatContext.Provider>;
}

export function useBuddyChat(): BuddyChatContextValue {
  const ctx = useContext(BuddyChatContext);
  if (!ctx) {
    throw new Error("useBuddyChat must be used within a BuddyChatProvider");
  }
  return ctx;
}