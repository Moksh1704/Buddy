import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import axios from "axios";
import { apiClient, getApiErrorMessage } from "@/lib/axios";
import ResumeHeader from "../components/resume/ResumeHeader";
import ResumeSummary from "../components/resume/ResumeSummary";
import ResumePreview from "../components/resume/ResumePreview";
import type {
  ResumeFile,
  ResumeSummaryData,
  ResumePreviewData,
} from "../types/resume";

interface StatusMessage {
  type: "success" | "error";
  text: string;
}

function inferFileType(fileName: string): ResumeFile["fileType"] {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "docx" || ext === "doc") return "docx";
  if (ext === "txt") return "txt";
  return "pdf";
}

/**
 * Tolerant mapper from the FastAPI resume-metadata response to
 * ResumeFile. Handles the documented POST /resume/upload shape
 * (original_filename, stored_filename, file_size, created_at, id)
 * plus a couple of likely aliases, in case GET /resume/ names fields
 * slightly differently.
 */
function mapApiResumeToFile(data: Record<string, unknown>): ResumeFile {
  const fileName =
    (data.original_filename as string) ??
    (data.filename as string) ??
    (data.file_name as string) ??
    (data.fileName as string) ??
    "resume.pdf";

  const uploadedAt =
    (data.updated_at as string) ??
    (data.uploaded_at as string) ??
    (data.created_at as string) ??
    (data.uploadedAt as string) ??
    new Date().toISOString();

  const sizeKBField = data.size_kb ?? data.sizeKB;
  const sizeBytesField = data.file_size ?? data.size_bytes ?? data.size;
  const sizeKB =
    typeof sizeKBField === "number"
      ? sizeKBField
      : typeof sizeBytesField === "number"
        ? Math.max(1, Math.round(sizeBytesField / 1024))
        : 0;

  const id = data.id ?? data.resume_id ?? fileName;
  const parsedText = typeof data.parsed_text === "string" ? data.parsed_text : undefined;

  return {
    id: String(id),
    fileName,
    fileType: inferFileType(fileName),
    sizeKB,
    uploadedAt,
    status: "ready",
    parsedText,
  };
}

/**
 * Maps the backend's `analysis` object (from POST /resume/upload, and
 * from GET /resume/ if that endpoint also returns it) into
 * ResumeSummaryData. Returns null — never fake data — when analysis is
 * missing, malformed, or explicitly marked unsuccessful, so the page can
 * fall back to an honest "analysis unavailable" state instead of
 * crashing or showing fabricated scores.
 */
function mapApiAnalysisToSummary(analysis: unknown): ResumeSummaryData | null {
  if (!analysis || typeof analysis !== "object") return null;

  const a = analysis as Record<string, unknown>;

  if (a.success === false) return null;

  const overallScore = typeof a.overall_score === "number" ? a.overall_score : null;
  if (overallScore === null) return null;

  const asStringArray = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

  return {
    overallScore,
    atsScore: overallScore,
    categories: [],
    summaryText: typeof a.summary === "string" ? a.summary : "",
    strengths: asStringArray(a.strengths),
    missingKeywords: asStringArray(a.missing_keywords),
    weakSections: asStringArray(a.weak_sections),
    strongSections: asStringArray(a.strong_sections),
    improvements: asStringArray(a.improvements),
    estimatedScoreAfterImprovements:
      typeof a.estimated_score_after_improvements === "number"
        ? a.estimated_score_after_improvements
        : null,
  };
}

/**
 * The backend doesn't return structured candidate/section data, so the
 * preview pane only ever knows "no file" vs. "file exists, structured
 * preview unavailable." Never fabricates content.
 */
function buildPreviewState(file: ResumeFile | null): ResumePreviewData | null {
  if (!file || !file.fileName || !file.fileName.trim()) return null;
  return {
    fileName: file.fileName,
    parsedText: file.parsedText,
    status: file.parsedText ? "ready" : "unavailable",
  };
}

/**
 * A resume-metadata response may come back either flat (fields directly
 * on the payload) or nested under `resume` (as POST /resume/upload
 * documents it: { success, resume, analysis }). This normalizes either
 * shape to the object mapApiResumeToFile expects.
 */
function extractResumeRecord(data: Record<string, unknown>): Record<string, unknown> {
  return data.resume && typeof data.resume === "object"
    ? (data.resume as Record<string, unknown>)
    : data;
}

export default function ResumePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<ResumeFile | null>(null);
  const [summary, setSummary] = useState<ResumeSummaryData | null>(null);
  const [preview, setPreview] = useState<ResumePreviewData | null>(null);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<StatusMessage | null>(null);

  const handleRunAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const { data } = await apiClient.post("/ats/analyze");
      const mappedSummary = mapApiAnalysisToSummary(data);
      if (mappedSummary) {
        setSummary(mappedSummary);
        setStatusMessage({ type: "success", text: "ATS analysis completed successfully." });
      } else {
        setAnalysisError("AI analysis returned an unparseable response.");
      }
    } catch (error) {
      setAnalysisError(getApiErrorMessage(error));
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const fetchActiveResume = useCallback(async () => {
    setIsInitialLoading(true);
    try {
      const { data } = await apiClient.get("/resume/");
      const mappedFile = mapApiResumeToFile(extractResumeRecord(data));
      setFile(mappedFile);
      setSummary(mapApiAnalysisToSummary(data?.analysis));
      setPreview(buildPreviewState(mappedFile));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        // No active resume yet — this is the normal empty state, not an error.
        setFile(null);
        setSummary(null);
        setPreview(null);
      } else {
        setFile(null);
        setSummary(null);
        setPreview(null);
        setStatusMessage({ type: "error", text: getApiErrorMessage(error) });
      }
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveResume();
  }, [fetchActiveResume]);

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleReplaceClick = () => fileInputRef.current?.click();

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    event.target.value = ""; // allow re-selecting the same file later
    if (!selected) return;

    setStatusMessage(null);
    const previousFile = file;

    // Reflect the in-flight upload using the same status the UI already
    // knows how to render (ResumeHeader shows a spinner for "uploading").
    setFile({
      id: "uploading",
      fileName: selected.name,
      fileType: inferFileType(selected.name),
      sizeKB: Math.max(1, Math.round(selected.size / 1024)),
      uploadedAt: new Date().toISOString(),
      status: "uploading",
    });

    const formData = new FormData();
    formData.append("file", selected);

    try {
      const { data } = await apiClient.post("/resume/upload", formData, {
        headers: { "Content-Type": undefined },
      });

      const mappedFile = mapApiResumeToFile(extractResumeRecord(data));
      const mappedSummary = mapApiAnalysisToSummary(data?.analysis);

      setFile(mappedFile);
      setSummary(mappedSummary);
      setPreview(buildPreviewState(mappedFile));
      setStatusMessage({ type: "success", text: "Resume uploaded and parsed successfully." });

      // Kick off ATS analysis in the background
      handleRunAnalysis();
    } catch (error) {
      setFile(previousFile);
      setStatusMessage({ type: "error", text: getApiErrorMessage(error) });
    }
  };

  const handleDownloadClick = async () => {
    if (!file || isDownloading) return;

    setIsDownloading(true);
    setStatusMessage(null);
    try {
      const response = await apiClient.get("/resume/download", {
        responseType: "blob",
      });

      const disposition = response.headers["content-disposition"] as string | undefined;
      const filenameMatch = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
      const downloadName = filenameMatch?.[1] ? decodeURIComponent(filenameMatch[1]) : file.fileName;

      const url = URL.createObjectURL(response.data as Blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setStatusMessage({ type: "error", text: getApiErrorMessage(error) });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!file || isDeleting) return;
    if (!window.confirm("Delete your resume? This can't be undone.")) return;

    setIsDeleting(true);
    setStatusMessage(null);
    try {
      await apiClient.delete("/resume/");
      setFile(null);
      setSummary(null);
      setPreview(null);
      setStatusMessage({ type: "success", text: "Resume deleted." });
    } catch (error) {
      setStatusMessage({ type: "error", text: getApiErrorMessage(error) });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isInitialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading resume…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-8">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelected}
          className="hidden"
        />

        {statusMessage && (
          <div
            role="status"
            className={`rounded-lg border px-4 py-2.5 text-sm ${
              statusMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400"
                : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <ResumeHeader
          file={file}
          summary={summary}
          onUploadClick={handleUploadClick}
          onReplaceClick={handleReplaceClick}
          onDownloadClick={handleDownloadClick}
          onDeleteClick={handleDeleteClick}
        />

        <ResumeSummary
          summary={summary}
          hasResume={!!file}
          isAnalyzing={isAnalyzing}
          onAnalyze={handleRunAnalysis}
          analysisError={analysisError}
        />

        <ResumePreview preview={preview} />
      </div>
    </div>
  );
}