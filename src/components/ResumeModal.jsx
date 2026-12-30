"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  X,
  Download,
  Printer,
  FileText,
  Loader2,
  RotateCw,
  AlertTriangle,
} from "lucide-react";
import { personalInfo } from "@/data/portfolioData";

const PDF_URL = "/resume.pdf";
const PDF_VIEW_URL = `${PDF_URL}#view=FitH&navpanes=0`;
const PDFJS_WORKER_URL = "/pdf.worker.min.mjs";

/**
 * Below this width — and on touch devices with a very short viewport
 * (a phone in landscape) — the native PDF viewer cannot fit the page, so the
 * pages are painted with pdf.js instead. The `pointer: coarse` half keeps
 * short desktop windows on the browser's own viewer.
 */
const COMPACT_PDF_QUERY =
  "(max-width: 767px), (max-height: 560px) and (pointer: coarse)";

function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );
  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query]
  );
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

function getDownloadName() {
  const name = (personalInfo.name || "Atik Hassan").trim().replace(/\s+/g, "-");
  return `${name}-CV.pdf`;
}

/**
 * Chrome/Edge block scripted printing of a native PDF iframe, so printing is
 * rendered on demand with pdf.js (lazy loaded — only when Print is clicked).
 */
async function printPdfWithPdfJs() {
  const existing = document.getElementById("resume-print-root");
  if (existing) existing.remove();

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;

  const pdf = await pdfjs.getDocument({ url: PDF_URL }).promise;
  const root = document.createElement("div");
  root.id = "resume-print-root";
  root.setAttribute("aria-hidden", "true");

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.className = "resume-print-page";
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    root.appendChild(canvas);
  }

  document.body.appendChild(root);
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener("afterprint", cleanup);
    root.remove();
    pdf.destroy?.();
  };

  window.addEventListener("afterprint", cleanup);
  // Fallback cleanup for browsers that never fire afterprint.
  window.setTimeout(cleanup, 120000);

  window.print();
}

/**
 * Phone/tablet-portrait viewer. The browser's built-in PDF viewer draws its own
 * toolbar and does not reflow the page to the modal width on every mobile
 * browser, so the pages are painted with pdf.js instead: they always fit the
 * available width, stay scrollable and never overflow horizontally.
 */
function CompactPdfPages({ reloadKey, onReady, onFail }) {
  const hostRef = useRef(null);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);

  useEffect(() => {
    readyRef.current = onReady;
    failRef.current = onFail;
  }, [onReady, onFail]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let cancelled = false;
    let doc = null;
    let paintedWidth = 0;
    let painting = false;

    const measureAvailable = () => {
      const styles = window.getComputedStyle(host);
      return (
        host.clientWidth -
        (parseFloat(styles.paddingLeft) || 0) -
        (parseFloat(styles.paddingRight) || 0)
      );
    };

    const paint = async () => {
      if (!doc || cancelled || painting) return;

      const available = measureAvailable();
      if (available < 1 || Math.abs(available - paintedWidth) < 2) return;

      painting = true;
      let painted = false;
      try {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pages = [];

        for (let index = 1; index <= doc.numPages; index += 1) {
          const page = await doc.getPage(index);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: (available / base.width) * dpr,
          });
          const canvas = document.createElement("canvas");
          canvas.className = "resume-pdf-page";
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvas, viewport }).promise;
          if (cancelled) return;
          pages.push(canvas);
        }

        if (cancelled) return;
        paintedWidth = available;
        host.replaceChildren(...pages);
        painted = true;
        readyRef.current?.();
      } catch {
        if (!cancelled) failRef.current?.();
      } finally {
        painting = false;
      }

      // A resize can land while the pages are still rendering: refit once more
      // for the new width instead of leaving the pages at a stale size.
      if (painted && !cancelled) {
        const next = measureAvailable();
        if (next >= 1 && Math.abs(next - paintedWidth) >= 2) paint();
      }
    };

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        doc = await pdfjs.getDocument({ url: PDF_URL }).promise;
        if (cancelled) return;
        await paint();
      } catch {
        if (!cancelled) failRef.current?.();
      }
    })();

    // Rotation and viewport changes refit the pages to the new width.
    const observer = new ResizeObserver(() => {
      paint().catch(() => {});
    });
    observer.observe(host);

    return () => {
      cancelled = true;
      observer.disconnect();
      doc?.destroy?.();
    };
  }, [reloadKey]);

  return (
    <div
      ref={hostRef}
      data-lenis-prevent
      className="resume-pdf-scroll h-full w-full overflow-y-auto overflow-x-hidden overscroll-contain p-2 sm:p-3"
    />
  );
}

export default function ResumeModal({ isOpen, onClose }) {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [compactFailed, setCompactFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [printing, setPrinting] = useState(false);
  const [printError, setPrintError] = useState("");

  const dialogRef = useRef(null);
  const iframeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  const isCompact = useMediaQuery(COMPACT_PDF_QUERY);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const downloadResume = useCallback(() => {
    const link = document.createElement("a");
    link.href = PDF_URL;
    link.download = getDownloadName();
    document.body.appendChild(link);
    link.click();
    // Remove on the next turn so the browser can start the download.
    window.setTimeout(() => link.remove(), 1000);
  }, []);

  // Background scroll lock, Escape to close, focus handoff.
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    const lenis = window.__lenis;

    if (lenis) {
      lenis.stop();
    } else {
      document.body.style.overflow = "hidden";
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus?.({ preventScroll: true });
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      if (lenis) {
        lenis.start();
      } else {
        document.body.style.overflow = "";
      }
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  // Verify the PDF is actually reachable and is a valid PDF before showing it.
  useEffect(() => {
    if (!isOpen) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(PDF_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(response.status === 404 ? "missing" : "http");
        }

        const bytes = new Uint8Array(await response.arrayBuffer());
        const header = String.fromCharCode(...bytes.slice(0, 5));
        if (!header.startsWith("%PDF-")) throw new Error("invalid");

        if (!cancelled) setStatus("ready");
      } catch (error) {
        if (cancelled || error?.name === "AbortError") return;
        setStatus("error");
        setErrorMessage(
          error?.message === "missing"
            ? "The resume file could not be found on the server."
            : "The resume file could not be loaded. Check your connection and try again."
        );
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isOpen, reloadKey]);

  const handleFrameLoad = () => {
    setFrameLoaded(true);

    // When the browser exposes the frame document, forward Escape from it.
    // (Chrome/Edge's PDF viewer is cross-origin; this throws and is ignored.)
    try {
      const frameDoc = iframeRef.current?.contentDocument;
      if (frameDoc) {
        frameDoc.addEventListener("keydown", (event) => {
          if (event.key === "Escape") onCloseRef.current?.();
        });
      }
    } catch {
      /* cross-origin native PDF viewer */
    }
  };

  const handlePrint = useCallback(async () => {
    if (printing) return;
    setPrintError("");
    setPrinting(true);

    try {
      await printPdfWithPdfJs();
    } catch {
      // Last resort: ask the embedded viewer to print (works in Firefox).
      try {
        const frameWindow = iframeRef.current?.contentWindow;
        if (!frameWindow) throw new Error("no frame");
        frameWindow.focus();
        frameWindow.print();
      } catch {
        setPrintError(
          "Printing isn't available in this browser. Download the PDF and print it from your device."
        );
      }
    } finally {
      setPrinting(false);
    }
  }, [printing]);

  const handleRetry = () => {
    setStatus("loading");
    setErrorMessage("");
    setFrameLoaded(false);
    setCompactFailed(false);
    setPrintError("");
    setReloadKey((key) => key + 1);
  };

  if (!isOpen) return null;

  const displayName = "ATIK HASSAN";
  const displayRole = "MERN Stack Developer";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-title"
      className="fixed inset-0 z-[60] flex items-stretch justify-center bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-200 sm:items-center sm:p-4 lg:p-6"
    >
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal shell: full screen on phones, centered card on tablet/desktop */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        data-lenis-prevent
        className="relative z-10 flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-[#0b1120] shadow-[0_25px_100px_-20px_rgba(0,0,0,0.8)] outline-none sm:h-[min(94dvh,980px)] sm:rounded-3xl sm:border sm:border-white/10"
      >
        {/* Decorative Top Accent */}
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 sm:h-1.5" />

        {/* Header */}
        <div className="resume-modal-header flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-br from-slate-900/90 via-[#0b1120] to-indigo-950/20 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-4 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div className="resume-modal-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400 shadow-lg shadow-blue-950/20 sm:h-11 sm:w-11 sm:rounded-2xl">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-blue-400 sm:text-[10px] sm:tracking-[0.24em]">
                Resume / CV
              </p>
              <h3
                id="resume-title"
                className="truncate text-sm font-bold tracking-tight text-white sm:text-lg lg:text-xl"
              >
                {displayName}
              </h3>
              <p className="resume-modal-role hidden truncate text-xs font-medium text-slate-400 sm:block">
                {displayRole}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={downloadResume}
              aria-label="Download resume PDF"
              title="Download PDF"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span className="hidden text-xs font-semibold sm:inline">Download</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={printing || status !== "ready"}
              aria-label={printing ? "Preparing PDF for printing" : "Print resume PDF"}
              title="Print PDF"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-all duration-200 hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-auto sm:px-3.5"
            >
              {printing ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <Printer className="h-4 w-4 shrink-0" />
              )}
              <span className="hidden text-xs font-semibold sm:inline">
                {printing ? "Preparing…" : "Print"}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              title="Close"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition-all duration-200 hover:border-red-400/20 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Print error notice */}
        {printError && (
          <div
            role="alert"
            className="flex shrink-0 items-start gap-2 border-b border-amber-400/20 bg-amber-500/[0.08] px-4 py-2.5 text-xs leading-5 text-amber-200 sm:px-5"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1">{printError}</span>
            <button
              type="button"
              onClick={() => setPrintError("")}
              aria-label="Dismiss print notice"
              className="shrink-0 rounded-md p-0.5 text-amber-200/70 transition-colors hover:text-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* PDF area */}
        <div className="relative min-h-0 flex-1 overflow-hidden bg-slate-900/70">
          {status === "error" ? (
            <div className="flex h-full w-full items-center justify-center overflow-y-auto overscroll-contain px-5 py-8">
              <div className="w-full max-w-md text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-500/10 text-amber-400">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h4 className="text-base font-bold text-white sm:text-lg">
                  Unable to display the resume
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {errorMessage ||
                    "The resume file could not be loaded. Check your connection and try again."}
                </p>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500 active:translate-y-0"
                  >
                    <RotateCw className="h-4 w-4" />
                    Try again
                  </button>

                  <button
                    type="button"
                    onClick={downloadResume}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition-all duration-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {isCompact && !compactFailed ? (
                <CompactPdfPages
                  reloadKey={reloadKey}
                  onReady={() => setFrameLoaded(true)}
                  onFail={() => setCompactFailed(true)}
                />
              ) : (
                <iframe
                  key={reloadKey}
                  ref={iframeRef}
                  src={PDF_VIEW_URL}
                  title={`${displayName} — Resume PDF`}
                  onLoad={handleFrameLoad}
                  onError={() => {
                    setStatus("error");
                    setErrorMessage(
                      "Your browser could not display the embedded PDF. You can still download it below."
                    );
                  }}
                  className="block h-full w-full max-w-full border-0 bg-white"
                />
              )}

              {(!frameLoaded || status === "loading") && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1120]/85 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
                    <p className="text-xs font-medium tracking-wide text-slate-400">
                      Loading resume…
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
