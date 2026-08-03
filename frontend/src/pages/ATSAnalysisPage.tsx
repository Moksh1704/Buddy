// src/pages/ATSAnalysisPage.tsx

import { useState } from "react";
import { ChevronDown, ChevronUp, Star, Sparkles, Target } from "lucide-react";

import { ATSHeader } from "@/components/ats/ATSHeader";
import { ResumeViewer } from "@/components/ats/ResumeViewer";
import { BuddyConversation } from "@/components/ats/BuddyConversation";
import { QuickAnalysisCards } from "@/components/ats/QuickAnalysisCards";
import { ImprovePanel } from "@/components/ats/ImprovePanel";
import { EmptyState } from "@/components/ats/EmptyState";

import { mockATSAnalysis } from "@/data/ats/mockATSAnalysis";

export default function ATSAnalysisPage() {
  const analysis = mockATSAnalysis;
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [isImprovePanelOpen, setIsImprovePanelOpen] = useState(false);

  const hasResume = Boolean(analysis?.resume);

  const strengths = analysis.contentQuality
    .filter((item) => item.rating === "Excellent" || item.rating === "Good")
    .map((item) => `${item.section} section is strong`);

  const weakSections = Array.from(
    new Set(
      analysis.contentQuality
        .filter((item) => item.rating === "Needs Work" || item.rating === "Poor")
        .map((item) => item.section)
    )
  );

  const strongSections = Array.from(
    new Set(
      analysis.contentQuality
        .filter((item) => item.rating === "Excellent" || item.rating === "Good")
        .map((item) => item.section)
    )
  );

  const activeVersion = analysis.versions.find((v) => v.isActive);

  function handleAnalyzeAgain() {
    setIsAnalyzing(true);
    window.setTimeout(() => setIsAnalyzing(false), 1200);
  }

  function handleGenerateResume() {
    setIsImprovePanelOpen(false);
    // Hook up to backend resume generation endpoint.
  }

  function handleTailorToJob() {
    // Open job-tailoring flow.
  }

  function handleUploadResume() {
    // Navigate to Resume page.
  }

  if (!hasResume) {
    return (
      <div className="flex h-screen flex-col bg-background">
        <EmptyState onUploadResume={handleUploadResume} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ATSHeader
        isAnalyzing={isAnalyzing}
        onAnalyzeAgain={handleAnalyzeAgain}
        onBack={handleUploadResume}
      />

      {/* Hero */}
      <section className="mx-auto w-full max-w-2xl px-6 pb-8 pt-12 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          ATS Analysis
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{analysis.resume.name}</p>

        <div className="mt-6 text-6xl font-semibold tabular-nums text-foreground">
          {analysis.score.overall}
          <span className="text-2xl text-muted-foreground"> / 100</span>
        </div>

        <p className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">
          {analysis.score.statusLabel}
        </p>

        <div className="mt-3 flex items-center justify-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                i < analysis.buddyReview.interviewReadiness
                  ? "fill-amber-500 text-amber-500"
                  : "text-muted-foreground/40"
              }`}
            />
          ))}
        </div>

        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsImprovePanelOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Improve Resume
          </button>
          <button
            type="button"
            onClick={handleTailorToJob}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Target className="h-3.5 w-3.5" />
            Tailor to Job
          </button>
        </div>
      </section>

      {/* Resume Preview */}
      <ResumeViewer resume={analysis.resume} />

      {/* Buddy Review */}
      <BuddyConversation
        strengths={strengths}
        weaknesses={analysis.buddyReview.recommendations}
        estimatedScore={analysis.estimatedScoreAfterImprovements}
        onFixEverything={() => setIsImprovePanelOpen(true)}
      />

      {/* Quick Analysis */}
      <div className="px-6 pb-10">
        <QuickAnalysisCards
          missingKeywords={analysis.keywords.missing.map((k) => k.term)}
          weakSections={weakSections}
          strongSections={strongSections}
        />
      </div>

      {/* Version History */}
      <section className="mx-auto w-full max-w-2xl px-6 pb-16">
        <button
          type="button"
          onClick={() => setShowVersionHistory((v) => !v)}
          className="flex w-full items-center justify-between border-b border-border pb-3 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Version History
          {showVersionHistory ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {!showVersionHistory && activeVersion && (
          <p className="mt-3 text-sm text-foreground">
            Current Resume{" "}
            <span className="text-muted-foreground">
              — {activeVersion.label.replace("Current Resume — ", "")} Active
            </span>
          </p>
        )}

        {showVersionHistory && (
          <ul className="mt-3 space-y-2">
            {analysis.versions.map((version) => (
              <li key={version.id} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{version.label}</span>
                {version.isActive ? (
                  <span className="text-xs text-muted-foreground">Active</span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {new Date(version.updatedAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <ImprovePanel
        open={isImprovePanelOpen}
        improvements={analysis.improvements}
        estimatedScore={analysis.estimatedScoreAfterImprovements}
        onGenerate={handleGenerateResume}
        onCancel={() => setIsImprovePanelOpen(false)}
      />
    </div>
  );
}