"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

/**
 * ProjectScreenshot — optimized project preview with a graceful fallback.
 *
 * The parent must be `position: relative` because the image uses `fill`.
 * If the screenshot is missing or fails to load, a branded gradient panel
 * replaces it instead of a broken image or empty box.
 */
export default function ProjectScreenshot({
  project,
  sizes,
  priority = false,
  imageClassName = "",
}) {
  const [failed, setFailed] = useState(false);
  const screenshot = project?.screenshot;

  const initials = (project?.title || "Project")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  if (!screenshot || failed) {
    return (
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br ${
          project?.gradient || "from-sky-600 via-indigo-600 to-violet-700"
        }`}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-black/25 font-mono text-lg font-black tracking-[0.18em] text-white shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-sm">
          {initials}
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm">
          <ImageOff className="h-3 w-3" aria-hidden="true" />
          Preview unavailable
        </span>
      </div>
    );
  }

  return (
    <Image
      src={screenshot}
      alt={`${project.title} website screenshot`}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={imageClassName}
    />
  );
}
