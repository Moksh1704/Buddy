// src/pages/JobMatchPage.tsx
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { JobMatchHeader } from "@/components/jobMatch/JobMatchHeader";
import { EmptyState } from "@/components/jobMatch/EmptyState";
import { MatchScore } from "@/components/jobMatch/MatchScore";
import { SkillsOverview } from "@/components/jobMatch/RequirementsComparison";
import { ResumeImprovements } from "@/components/jobMatch/ResumeImprovements";
import { InterviewPrediction } from "@/components/jobMatch/InterviewPrediction";
import { AnalyzeAnotherJob } from "@/components/jobMatch/AnalyzeAnotherJob";
import { mockJobMatch } from "@/data/jobMatch/mockJobMatch";
import type { JobMatchResult } from "@/types/jobMatch";

export default function JobMatchPage() {
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    window.setTimeout(() => {
      setResult(mockJobMatch);
      setIsAnalyzing(false);
    }, 1200);
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-5xl px-6 pb-6 pt-4 md:px-8">
        <JobMatchHeader />

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <EmptyState onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex flex-col gap-6"
            >
              <MatchScore
                score={result.overallMatch}
                status={result.matchStatus}
              />
              <SkillsOverview
                matchingSkills={result.matchingSkills}
                missingSkills={result.missingSkills}
              />
              <ResumeImprovements improvements={result.improvements} />
              <InterviewPrediction
                probability={result.interviewPrediction.probability}
                confidence={result.interviewPrediction.confidence}
                topics={result.interviewPrediction.topics}
              />
              <AnalyzeAnotherJob onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}