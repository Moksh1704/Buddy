import { motion } from "framer-motion";

interface PlaceholderPageProps {
  title: string;
}

/**
 * Generic stub used for every nav destination that doesn't have a
 * real feature yet (Team, Projects, Analytics, Settings). One
 * reusable component instead of four near-identical files — when a
 * route gets real content, its route entry swaps this out for the
 * real page component.
 */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <h1 className="text-xl font-semibold text-primary">{title}</h1>
      <p className="mt-1 text-sm text-secondary">
        This section isn't built yet — it's wired into navigation so
        routing can be verified ahead of the feature.
      </p>
      <div className="mt-6 rounded-xl border border-dashed border-border bg-surface p-10 text-center">
        <p className="text-sm text-tertiary">Coming soon.</p>
      </div>
    </motion.div>
  );
}
