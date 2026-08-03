import { FileSearch } from "lucide-react";
import type { ResumePreviewData } from "../../types/resume";

interface ResumePreviewProps {
  preview: ResumePreviewData | null;
}

export default function ResumePreview({ preview }: ResumePreviewProps) {
  if (!preview) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-20 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <FileSearch className="h-6 w-6 text-zinc-400 dark:text-zinc-600" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Your resume will appear here once uploaded.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full lg:w-[70%]">
      <div className="rounded-lg border border-zinc-200 bg-white px-10 py-12 text-zinc-900 shadow-sm sm:px-14 sm:py-16 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
        <p className="text-xl font-semibold tracking-tight">{preview.candidateName}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{preview.headline}</p>

        <div className="mt-8 flex flex-col gap-7">
          {preview.sections
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <div key={section.id}>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                  {section.title}
                </p>
                <div className="mt-2 border-t border-zinc-200 dark:border-zinc-800" />
                <ul className="mt-3 flex flex-col gap-1.5 text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
                  {section.content.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}