// src/components/ats/ResumeViewer.tsx

import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import type { ResumeMeta } from "@/types/ats";

interface ResumeViewerProps {
  resume: ResumeMeta;
}

const MIN_ZOOM = 70;
const MAX_ZOOM = 130;
const ZOOM_STEP = 10;

export function ResumeViewer({ resume }: ResumeViewerProps) {
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-center gap-1 border-b border-border bg-background px-4 py-2">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
          disabled={zoom <= MIN_ZOOM}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span className="w-10 text-center text-xs tabular-nums text-muted-foreground">{zoom}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
          disabled={zoom >= MAX_ZOOM}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-1 justify-center overflow-auto bg-muted/40 px-6 py-8">
        <div
          className="h-fit shrink-0 origin-top bg-card shadow-sm ring-1 ring-border transition-transform"
          style={{
            width: "8.5in",
            aspectRatio: "8.5 / 11",
            transform: `scale(${zoom / 100})`,
          }}
        >
          <iframe
            src={resume.fileUrl}
            title={resume.name}
            className="h-full w-full rounded-[1px]"
          />
        </div>
      </div>
    </div>
  );
}