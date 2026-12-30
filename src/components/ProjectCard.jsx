"use client";

import { ArrowUpRight, ExternalLink, Eye, Lock } from "lucide-react";
import { GithubIcon } from "@/components/Icons";
import { TechIcon } from "@/components/TechIcons";
import ProjectScreenshot from "@/components/ProjectScreenshot";
import { getProjectRepoLinks, isValidHttpUrl } from "@/lib/urls";

/**
 * ProjectCard — premium vertical portrait card used in the 3D orbit showcase.
 *
 * Layout:
 * - browser chrome + screenshot (top)
 * - project details (bottom)
 *
 * Keeps all existing project content/actions: title, subtitle, description,
 * technologies, Live Demo, repository links (GitHub or Client/Server), and
 * Case Study modal trigger.
 */
export default function ProjectCard({
  project,
  index = 0,
  isFront = true,
  onViewCaseStudy,
}) {
  const projectNumber = String(index + 1).padStart(2, "0");
  const liveUrl = isValidHttpUrl(project.liveUrl) ? project.liveUrl : null;
  const repoLinks = getProjectRepoLinks(project);
  const domain = liveUrl
    ? liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "localhost:3000";

  return (
    <article
      className={`project-card group relative isolate flex h-full w-full flex-col overflow-hidden rounded-[1.6rem] border bg-white/96 transition-[border-color,box-shadow,transform] duration-500 dark:bg-[#070d1f]/96 ${
        isFront
          ? "border-sky-500/45 shadow-[0_28px_70px_-34px_rgba(15,23,42,0.45),0_0_42px_-16px_rgba(22,139,255,0.3),inset_0_1px_0_0_rgba(255,255,255,0.72)] dark:border-[#168bff]/45 dark:shadow-[0_36px_90px_-28px_rgba(2,6,23,1),0_0_48px_-14px_rgba(22,139,255,0.42),inset_0_1px_0_0_rgba(141,231,255,0.16)]"
          : "border-slate-200/90 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.35)] dark:border-white/10 dark:shadow-[0_24px_60px_-30px_rgba(2,6,23,0.95),inset_0_1px_0_0_rgba(255,255,255,0.06)]"
      }`}
    >
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(56,189,248,0.14),transparent_42%),radial-gradient(circle_at_85%_100%,rgba(139,92,246,0.14),transparent_46%)] opacity-60 dark:opacity-90"
      />

      {/* Top edge sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-sky-400/45 to-transparent opacity-70"
      />

      {/* =========================
          PREVIEW (TOP)
      ========================== */}
      <div className="relative flex w-full shrink-0 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200/90 bg-slate-100/95 px-3 py-2 dark:border-white/[0.07] dark:bg-[#0a1227]/95">
          <div aria-hidden="true" className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          </div>
          <div className="ml-1.5 flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-slate-200/90 bg-white/90 px-2.5 py-1 dark:border-white/[0.05] dark:bg-black/25">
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

        <div className="relative aspect-[16/10] overflow-hidden">
          <ProjectScreenshot
            project={project}
            sizes="(min-width: 1280px) 380px, (min-width: 1024px) 340px, (min-width: 640px) 320px, 88vw"
            imageClassName="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent dark:from-[#070d1f] dark:via-[#070d1f]/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-indigo-600/20 via-transparent to-sky-400/15 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          {project.badge && (
            <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-slate-200/80 bg-white/88 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-sky-700 backdrop-blur-md dark:border-white/10 dark:bg-black/55 dark:text-sky-200">
              {project.badge}
            </span>
          )}

          <span className="pointer-events-none absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white/88 text-sky-700 backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none dark:border-white/10 dark:bg-black/45 dark:text-sky-200">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>

          <span className="pointer-events-none absolute bottom-3 left-4 z-20 font-mono text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-white/55">
            Project {projectNumber}
          </span>

          {onViewCaseStudy && (
            <button
              type="button"
              onClick={() => onViewCaseStudy(project)}
              aria-label={`Open ${project.title} case study`}
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400/80"
            />
          )}
        </div>
      </div>

      {/* =========================
          DETAILS (BOTTOM)
      ========================== */}
      <div className="relative flex min-h-0 flex-1 flex-col p-4 sm:p-5">
        <div className="min-h-0">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-sky-700/75 dark:text-sky-300/75">
            {projectNumber} / Featured
          </p>
          <h3 className="mt-1.5 text-[1.25rem] font-bold leading-tight tracking-tight text-slate-900 sm:text-[1.6rem] dark:text-white">
            {project.title}
          </h3>
          {project.subtitle && (
            <p className="mt-1 line-clamp-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-sky-700/80 dark:text-sky-300/80">
              {project.subtitle}
            </p>
          )}

          <p className="mt-3 line-clamp-3 text-[12px] leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-400">
            {project.description}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(project.technologies || []).slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100/90 px-2 py-1 font-mono text-[9px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-300"
              >
                <TechIcon
                  tech={tech}
                  className="h-3 w-3 shrink-0 text-sky-600/80 dark:text-sky-300/80"
                />
                {tech}
              </span>
            ))}
            {(project.technologies || []).length > 5 && (
              <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100/90 px-2 py-1 font-mono text-[9px] font-medium text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-400">
                +{project.technologies.length - 5}
              </span>
            )}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-600 px-4 py-2 text-[11px] font-semibold text-white shadow-[0_12px_30px_-14px_rgba(99,102,241,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-14px_rgba(99,102,241,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 active:translate-y-0 motion-reduce:transform-none sm:text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Demo</span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </a>
          )}

          {repoLinks.map((repo) => {
            const isSplitRepo = repo.key !== "source";
            return (
              <a
                key={repo.key}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} — ${repo.name}`}
                title={repo.name}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white/80 py-2 text-[11px] font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 active:translate-y-0 motion-reduce:transform-none sm:text-xs dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08] ${
                  isSplitRepo
                    ? "px-2.5 lg:min-w-10 lg:flex-col lg:justify-center lg:gap-0.5 lg:px-1.5 lg:py-1 lg:text-[8px]"
                    : "px-3.5"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <GithubIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className={isSplitRepo ? "leading-none" : undefined}>
                  {repo.label}
                </span>
              </a>
            );
          })}

          {onViewCaseStudy && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewCaseStudy(project);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-violet-600 transition-colors duration-200 hover:bg-violet-500/10 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:ml-auto sm:text-xs dark:text-violet-300 dark:hover:bg-violet-400/10 dark:hover:text-violet-200"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Case Study</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
