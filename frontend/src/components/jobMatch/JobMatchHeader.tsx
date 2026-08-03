// src/components/jobMatch/JobMatchHeader.tsx
import { motion } from "framer-motion";

export function JobMatchHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-6 flex flex-col items-center text-center"
    >
      <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        Job Match
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground md:text-base">
        Compare your resume against any job posting and discover exactly what
        recruiters are looking for.
      </p>
    </motion.div>
  );
}