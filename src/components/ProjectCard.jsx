
"use client";

import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  Eye,
  Lock,
} from "lucide-react";
import { GithubIcon } from "@/components/Icons";
import { TechIcon } from "@/components/TechIcons";
import ProjectScreenshot from "@/components/ProjectScreenshot";
import { isValidHttpUrl } from "@/lib/urls";

/**
 * ProjectCard — premium vertical case-study card that becomes horizontal on
 * desktop.
 *
 * Mobile / tablet:
 * Browser chrome + Screenshot TOP | Project Details BELOW
 *
 * Desktop (lg+):
 * Browser chrome + Screenshot LEFT | Project Details RIGHT (fixed order)
 *
 * Preserves existing:
 * - IntersectionObserver
 * - Electric border animation
 * - Case study modal
 * - Live Demo and GitHub links
 * - Technology icons
 */

export default function ProjectCard({
  project,
  index = 0,
  isFront = true,
  isStacked = false,
  onBringForward,
  onViewCaseStudy,
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return undefined;

    const deckItem = node.closest(".project-deck__item");

    if (typeof IntersectionObserver === "undefined") {
      node.dataset.inView = "true";

      if (deckItem) {
        deckItem.dataset.inView = "true";
      }

      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const inView = entry.isIntersecting ? "true" : "false";

          node.dataset.inView = inView;

          if (deckItem) {
            deckItem.dataset.inView = inView;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const projectNumber = String(index + 1).padStart(2, "0");

  const liveUrl = isValidHttpUrl(project.liveUrl)
    ? project.liveUrl
    : null;

  const githubUrl = isValidHttpUrl(project.githubUrl)
    ? project.githubUrl
    : null;

  const domain = liveUrl
    ? liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "localhost:3000";

  return (
    <article
      ref={cardRef}
      onClick={
        isStacked && !isFront && onBringForward
          ? () => onBringForward()
          : undefined
      }
      className={`project-card group relative isolate flex h-full w-full max-w-none flex-col overflow-hidden rounded-3xl border bg-white transition-[transform,border-color,box-shadow] duration-500 motion-reduce:transform-none motion-reduce:transition-none lg:flex-row lg:items-stretch lg:gap-6 dark:bg-[#070d1f] ${
        isStacked && isFront
          ? "border-sky-500/45 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35),0_0_40px_-16px_rgba(22,139,255,0.25),inset_0_1px_0_0_rgba(255,255,255,0.6)] dark:border-[#168bff]/45 dark:shadow-[0_34px_84px_-24px_rgba(2,6,23,1),0_0_46px_-14px_rgba(22,139,255,0.4),inset_0_1px_0_0_rgba(141,231,255,0.14)]"
          : "border-slate-200 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.35)] hover:-translate-y-1 hover:border-sky-500/40 hover:shadow-[0_26px_60px_-30px_rgba(15,23,42,0.4),0_0_34px_-16px_rgba(22,139,255,0.25)] dark:border-white/10 dark:shadow-[0_24px_60px_-30px_rgba(2,6,23,0.95),inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-[#168bff]/35 dark:hover:shadow-[0_32px_76px_-28px_rgba(2,6,23,1),0_0_40px_-16px_rgba(22,139,255,0.3)]"
      }`}
    >
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(56,189,248,0.12),transparent_42%),radial-gradient(circle_at_85%_100%,rgba(139,92,246,0.12),transparent_45%)] opacity-40 dark:opacity-80"
      />

      {/* Electric top edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-sky-400/35 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* =================================
          PROJECT PREVIEW (TOP)
      ================================== */}
      <div className="project-card__preview relative flex w-full shrink-0 flex-col lg:w-[56%] lg:max-w-[56%]">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-[#0a1227]/95">
          <div
            aria-hidden="true"
            className="flex items-center gap-1.5"
          >
            <span className="h-2 w-2 rounded-full bg-rose-400/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          </div>

          <div className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 dark:border-white/[0.05] dark:bg-black/25">
            <Lock
              className="h-2.5 w-2.5 shrink-0 text-emerald-500 dark:text-emerald-400/80"
              strokeWidth={2.5}
              aria-hidden="true"
            />

            <span className="truncate font-mono text-[9px] tracking-wide text-slate-500 dark:text-slate-400">
              {domain}
            </span>
          </div>
        </div>

        {/* Screenshot */}
        <div className="project-card__media relative aspect-[16/10] max-h-80 overflow-hidden lg:aspect-auto lg:h-72 lg:max-h-none">
          <ProjectScreenshot
            project={project}
            sizes="(min-width: 1320px) 1320px, 100vw"
            imageClassName="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transform-none"
          />

          {/* Readability overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/15 to-transparent dark:from-[#050a18] dark:via-[#050a18]/15"
          />

          {/* Hover tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-indigo-600/25 via-transparent to-sky-400/15 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          {/* Project badge */}
          {project.badge && (
            <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-slate-200 bg-white/85 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-sky-700 backdrop-blur-md dark:border-white/10 dark:bg-black/55 dark:text-sky-200">
              {project.badge}
            </span>
          )}

          {/* External link cue */}
          <span className="pointer-events-none absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/85 text-sky-700 backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none dark:border-white/10 dark:bg-black/45 dark:text-sky-200">
            <ArrowUpRight
              className="h-4 w-4"
              aria-hidden="true"
            />
          </span>

          {/* Project number */}
          <span className="pointer-events-none absolute bottom-3 left-4 z-20 font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-white/55">
            Project {projectNumber}
          </span>

          {/* Case study overlay */}
          {onViewCaseStudy && (
            <button
              type="button"
              onClick={(event) => {
                if (!isFront && onBringForward) {
                  event.stopPropagation();
                  onBringForward();
                  return;
                }

                onViewCaseStudy(project);
              }}
              aria-label={
                isFront
                  ? `Open ${project.title} case study`
                  : `Bring ${project.title} card forward`
              }
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400/80"
            />
          )}
        </div>
      </div>

      {/* =================================
          PROJECT DETAILS (BELOW)
      ================================== */}
      <div className="project-card__details relative flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5 lg:p-6">
        {/* Title */}
        <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {project.title}
        </h3>

        {/* Subtitle */}
        {project.subtitle && (
          <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-sky-700/80 dark:text-sky-300/80">
            {project.subtitle}
          </p>
        )}

        {/* Description */}
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
          {project.description}
        </p>

        {/* Technologies */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(project.technologies || []).map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-1 font-mono text-[9px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-300"
            >
              <TechIcon
                tech={tech}
                className="h-3 w-3 shrink-0 text-sky-600/80 dark:text-sky-300/80"
              />

              {tech}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-600 px-4 py-2 text-[11px] font-semibold text-white shadow-[0_12px_30px_-14px_rgba(99,102,241,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-14px_rgba(99,102,241,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 active:translate-y-0 motion-reduce:transform-none sm:text-xs"
            >
              <ExternalLink
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />

              <span>Live Demo</span>

              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </a>
          )}

          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[11px] font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 active:translate-y-0 motion-reduce:transform-none sm:text-xs dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
            >
              <GithubIcon
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />

              <span>GitHub</span>
            </a>
          )}

          {onViewCaseStudy && (
            <button
              type="button"
              onClick={() => onViewCaseStudy(project)}
              className="ml-auto inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold text-violet-600 transition-colors duration-200 hover:bg-violet-500/10 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:text-xs dark:text-violet-300 dark:hover:bg-violet-400/10 dark:hover:text-violet-200"
            >
              <Eye
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />

              <span>Case Study</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
