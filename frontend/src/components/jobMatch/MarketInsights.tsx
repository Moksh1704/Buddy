// src/components/jobMatch/MarketInsights.tsx
import { motion } from "framer-motion";

interface MarketStat {
  id: string;
  title: string;
  value: string;
  description: string;
}

interface MarketInsightsProps {
  insights: MarketStat[];
}

export function MarketInsights({ insights }: MarketInsightsProps) {
  return (
    <div>
      <h2 className="text-base font-medium text-foreground">
        Market Insights
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Current hiring trends for this role.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {insights.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3, delay: index * 0.06 }}
            className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-foreground/20"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {item.title}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              {item.value}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {item.description}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}