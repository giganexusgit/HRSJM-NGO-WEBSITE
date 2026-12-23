"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileText, Loader2, X } from "lucide-react";
import styles from "./petitions.module.css";

interface PdfViewerModalProps {
  url: string;
  downloadUrl: string;
  title: string;
  pageCount?: number;
  onClose: () => void;
}

declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

const PDFJS_SRC = "/vendor/pdfjs/pdf.min.js";
const PDFJS_WORKER_SRC = "/vendor/pdfjs/pdf.worker.min.js";

function loadPdfJs(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
    return Promise.resolve(window.pdfjsLib);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${PDFJS_SRC}"]`);
    if (existing) {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
        resolve(window.pdfjsLib);
        return;
      }
      existing.addEventListener("load", () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error("PDF.js unavailable"));
        }
      });
      existing.addEventListener("error", () => reject(new Error("Failed to load PDF viewer")));
      return;
    }

    const script = document.createElement("script");
    script.src = PDFJS_SRC;
    script.async = true;
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
        resolve(window.pdfjsLib);
      } else {
        reject(new Error("PDF.js unavailable"));
      }
    };
    script.onerror = () => reject(new Error("Failed to load PDF.js"));
    document.head.appendChild(script);
  });
}

export default function PdfViewerModal({
  url,
  downloadUrl,
  title,
  pageCount,
  onClose,
}: PdfViewerModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [fallbackIframe, setFallbackIframe] = useState(false);
  const [renderedPages, setRenderedPages] = useState<number>(pageCount || 0);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    async function renderPdf() {
      setLoading(true);
      setFallbackIframe(false);
      try {
        const pdfjsLib = await loadPdfJs();
        const loadingTask = pdfjsLib.getDocument(url);
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        setRenderedPages(pdf.numPages);
        const container = containerRef.current;
        if (!container) return;
        container.innerHTML = "";

        const measuredWidth = container.clientWidth || Math.min(window.innerWidth, 920);
        const containerWidth = Math.max(measuredWidth - 20, 280);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const fitScale = containerWidth / unscaledViewport.width;
          const renderViewport = page.getViewport({ scale: fitScale * dpr });

          const pageWrapper = document.createElement("div");
          pageWrapper.className = styles.pdfPageWrap;

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = "100%";
          canvas.style.height = "auto";
          canvas.style.display = "block";

          const ctx = canvas.getContext("2d");
          if (ctx) {
            await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
          }

          const label = document.createElement("div");
          label.className = styles.pdfPageLabel;
          label.textContent = `Page ${pageNum} of ${pdf.numPages}`;

          pageWrapper.appendChild(canvas);
          pageWrapper.appendChild(label);
          container.appendChild(pageWrapper);
        }
      } catch {
        if (!cancelled) {
          setFallbackIframe(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void renderPdf();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div
      className={styles.pdfModalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.pdfModalShell}>
        <div className={styles.pdfModalHeader}>
          <div className={styles.pdfModalTitleWrap}>
            <FileText size={18} className="shrink-0 text-[#fad25c]" />
            <div className={styles.pdfModalTitleBlock}>
              <div className={styles.pdfModalTitle}>{title}</div>
              {renderedPages > 0 && (
                <div className={styles.pdfModalSub}>
                  {renderedPages} {renderedPages === 1 ? "Page" : "Pages"}
                </div>
              )}
            </div>
          </div>

          <div className={styles.pdfModalActions}>
            <a
              href={downloadUrl}
              download
              className={styles.pdfModalDownloadBtn}
              aria-label="Download PDF"
            >
              <Download size={14} />
              <span>Download</span>
            </a>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.pdfModalNewTabBtn}
              aria-label="Open PDF in new tab"
            >
              <ExternalLink size={14} />
            </a>
            <button
              type="button"
              onClick={onClose}
              className={styles.pdfModalCloseBtn}
              aria-label="Close document viewer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className={styles.pdfModalBody}>
          {loading && (
            <div className={styles.pdfLoadingState}>
              <Loader2 size={26} className="animate-spin text-[#062a4f]" />
              <span>Rendering document...</span>
            </div>
          )}

          {fallbackIframe ? (
            <iframe
              src={`${url}#view=FitH`}
              title={title}
              className={styles.pdfFallbackIframe}
            />
          ) : (
            <div ref={containerRef} className={styles.pdfCanvasList} />
          )}
        </div>
      </div>
    </div>
  );
}
