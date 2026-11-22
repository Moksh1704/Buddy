import { useState } from "react";
import { FileSearch, FileText, Copy, Check, Layers, AlignLeft } from "lucide-react";
import type { ResumePreviewData } from "../../types/resume";

interface ResumePreviewProps {
  preview: ResumePreviewData | null;
}

interface ParsedSection {
  title: string;
  content: string[];
}

const SECTION_PATTERNS = [
  "SUMMARY",
  "PROFESSIONAL SUMMARY",
  "PROFILE",
  "OBJECTIVE",
  "EXPERIENCE",
  "WORK EXPERIENCE",
  "PROFESSIONAL EXPERIENCE",
  "EMPLOYMENT HISTORY",
  "EDUCATION",
  "SKILLS",
  "TECHNICAL SKILLS",
  "CORE COMPETENCIES",
  "PROJECTS",
  "KEY PROJECTS",
  "PERSONAL PROJECTS",
  "CERTIFICATIONS",
  "LICENSES & CERTIFICATIONS",
  "AWARDS",
  "ACHIEVEMENTS",
  "HONORS & AWARDS",
  "PUBLICATIONS",
  "LANGUAGES",
];

function parseResumeText(rawText: string): ParsedSection[] {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim());
  const sections: ParsedSection[] = [];
  let currentTitle = "Overview";
  let currentLines: string[] = [];

  for (const line of lines) {
    if (!line) continue;

    // Check if line looks like a section header (e.g. "EXPERIENCE" or "Education:")
    const cleanHeader = line.replace(/[:\-#*]/g, "").trim().toUpperCase();
    const isHeading = SECTION_PATTERNS.some(
      (heading) => cleanHeader === heading || cleanHeader.startsWith(`${heading} `)
    );

    if (isHeading && line.length < 50) {
      if (currentLines.length > 0) {
        sections.push({ title: currentTitle, content: currentLines });
        currentLines = [];
      }
      currentTitle = line.replace(/[:\-#*]/g, "").trim();
    } else {
      currentLines.push(line);
    }
  }

  if (currentLines.length > 0) {
    sections.push({ title: currentTitle, content: currentLines });
  }

  return sections;
}

export default function ResumePreview({ preview }: ResumePreviewProps) {
  const [activeTab, setActiveTab] = useState<"structured" | "raw">("structured");
  const [copied, setCopied] = useState(false);

  if (!preview) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-20 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <FileSearch className="h-6 w-6 text-zinc-400 dark:text-zinc-600" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Your resume will appear here once uploaded.</p>
      </div>
    );
  }

  const displayName = preview.fileName && preview.fileName.trim() ? preview.fileName : "Your resume";
  const parsedText = preview.parsedText?.trim();

  const handleCopy = async () => {
    if (!parsedText) return;
    await navigator.clipboard.writeText(parsedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!parsedText) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-20 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <FileText className="h-6 w-6 text-zinc-400 dark:text-zinc-600" />
        <div className="max-w-sm">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Resume Preview</p>
          <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">Parsed content pending</p>
          <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            Resume uploaded, but text extraction is not available yet.
          </p>
          <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-600">{displayName}</p>
        </div>
      </div>
    );
  }

  const sections = parseResumeText(parsedText);

  return (
    <div className="mx-auto w-full max-w-4xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Parsed Resume Content</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{displayName}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
            <button
              onClick={() => setActiveTab("structured")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                activeTab === "structured"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Sections
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                activeTab === "raw"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <AlignLeft className="h-3.5 w-3.5" />
              Raw Text
            </button>
          </div>

          <button
            onClick={handleCopy}
            title="Copy extracted text"
            className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-6">
        {activeTab === "structured" ? (
          <div className="space-y-6">
            {sections.map((section, sIdx) => (
              <div key={sIdx} className="rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 dark:border-zinc-800/60 dark:bg-zinc-800/30">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {section.title}
                </h3>
                <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {section.content.map((line, lIdx) => {
                    const isBullet = line.startsWith("-") || line.startsWith("•") || line.startsWith("*");
                    const cleanLine = isBullet ? line.replace(/^[-•*]\s*/, "") : line;

                    return (
                      <div
                        key={lIdx}
                        className={isBullet ? "flex items-start gap-2 pl-2" : ""}
                      >
                        {isBullet && <span className="text-blue-500 font-bold">•</span>}
                        <span>{cleanLine}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <pre className="max-h-[600px] overflow-auto rounded-xl bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 whitespace-pre-wrap">
            {parsedText}
          </pre>
        )}
      </div>
    </div>
  );
}
