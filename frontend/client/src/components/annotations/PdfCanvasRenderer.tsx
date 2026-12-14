"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, ExternalLink, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PdfCanvasRendererProps {
  pdfUrl: string;
  title: string;
  activePage: number;
  zoomPercent?: number;
  onPageCountDetected?: (totalPages: number) => void;
  overlayInteractive?: boolean;
}

function decodeDataUrlToBytes(dataUrl: string): Uint8Array | null {
  try {
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx < 0) return null;
    const base64 = dataUrl.slice(commaIdx + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function PdfCanvasRenderer({
  pdfUrl,
  title,
  activePage,
  zoomPercent = 100,
  onPageCountDetected,
  overlayInteractive = false,
}: PdfCanvasRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const pdfDocRef = useRef<{
    numPages: number;
    getPage: (n: number) => Promise<{
      getViewport: (opts: { scale: number }) => { width: number; height: number };
      render: (ctx: {
        canvasContext: CanvasRenderingContext2D;
        viewport: { width: number; height: number };
        canvas: HTMLCanvasElement;
      }) => { promise: Promise<void>; cancel: () => void };
    }>;
    destroy?: () => Promise<void>;
  } | null>(null);

  const [loadingDoc, setLoadingDoc] = useState(true);
  const [renderingPage, setRenderingPage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [docReadyTick, setDocReadyTick] = useState(0);

  // Load PDF document whenever pdfUrl changes
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setErrorMsg(null);

    const load = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const source = pdfUrl.startsWith("data:")
          ? { data: decodeDataUrlToBytes(pdfUrl) || undefined }
          : { url: pdfUrl };

        const loadingTask = pdfjs.getDocument(source);
        const doc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        pdfDocRef.current = doc as unknown as typeof pdfDocRef.current;
        onPageCountDetected?.(doc.numPages);
        setDocReadyTick((t) => t + 1);
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Unable to render PDF pages directly."
        );
      } finally {
        if (!cancelled) setLoadingDoc(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      void pdfDocRef.current?.destroy?.();
      pdfDocRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfUrl]);

  // Render active page at crisp resolution into <canvas>
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || docReadyTick === 0) return;

    let cancelled = false;
    setRenderingPage(true);

    const renderPage = async () => {
      try {
        renderTaskRef.current?.cancel();
        const pageNum = Math.min(Math.max(1, activePage), doc.numPages);
        const page = await doc.getPage(pageNum);
        if (cancelled) return;

        // Render at high resolution so zooming 100-150% stays razor sharp
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const renderScale = (1.65 * Math.max(75, zoomPercent)) / 100;
        const viewport = page.getViewport({ scale: renderScale * dpr });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const task = page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (!cancelled && name !== "RenderingCancelledException") {
          setErrorMsg("Failed to render this PDF page.");
        }
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
    };
  }, [activePage, zoomPercent, docReadyTick]);

  if (errorMsg) {
    return (
      <div className="bg-white text-slate-900">
        <div className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>Showing browser PDF fallback ({errorMsg})</span>
          </span>
          {!pdfUrl.startsWith("data:") && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
            >
              <span>Open PDF</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <iframe
          src={pdfUrl}
          title={title}
          className={cn(
            "h-[620px] w-full border-0",
            overlayInteractive && "pointer-events-none"
          )}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full bg-[#E2E8F0] min-h-[360px] flex items-center justify-center">
      {(loadingDoc || renderingPage) && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-900/20 backdrop-blur-[1px]">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B9CFF]" />
          <span className="rounded-full bg-[#080D1A]/85 px-3 py-1 text-[11px] font-medium text-[#F4F6FC]">
            {loadingDoc ? "Loading PDF pages..." : `Rendering Page ${activePage}...`}
          </span>
        </div>
      )}

      {!loadingDoc && !errorMsg && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-[#080D1A]/75 px-2.5 py-1 text-[10px] font-semibold text-[#F4F6FC] backdrop-blur-md">
          <FileText className="h-3 w-3 text-[#8B9CFF]" />
          <span>Page {activePage}</span>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="block w-full h-auto bg-white shadow-sm"
      />
    </div>
  );
}
