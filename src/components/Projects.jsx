"use client";

import { useState, useCallback } from "react";
import { FolderGit2, ArrowUpRight, Layers } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";
import { projectsData, personalInfo } from "@/data/portfolioData";
import { GithubIcon } from "@/components/Icons";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Projects — single-column project list with a sticky deck on desktop.
 *
 * Every card is preserved (content, links, modal) and rendered at the Skills
 * content width, one below another. On lg+ each card pins under the navbar and
 * the next one slides over it, while each card's IntersectionObserver still
 * drives the alternating horizontal entrance. Touch devices simply scroll.
 */
export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleOpenCaseStudy = useCallback((project) => {
    const idx = projectsData.findIndex((p) => p.id === project.id);
    setSelectedIndex(idx >= 0 ? idx : 0);
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  // The quick-nav is quick navigation: scroll the chosen card to the top.
  const focusProject = useCallback((index) => {
    setActiveIndex(index);
    const project = projectsData[index];
    if (!project) return;

    const element = document.getElementById(`project-${project.id}`);
    if (!element) return;

    if (window.__lenis) {
      window.__lenis.scrollTo(element, { offset: -96 });
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    element.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative overflow-x-clip bg-white py-12 text-slate-900 transition-colors duration-500 dark:bg-[#050814] dark:text-white sm:py-16 lg:py-20"
    >
      {/* Ambient Electric Blue / Indigo Glows */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-[130px] dark:bg-[#168bff]/14" />
        <div className="absolute -right-32 top-1/2 h-96 w-96 rounded-full bg-indigo-500/10 blur-[130px] dark:bg-indigo-600/14" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-sky-400/10 blur-[120px] dark:bg-sky-500/10" />
      </div>

      <div className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-12 wide:px-20">
        <div className="mx-auto max-w-[1320px]">
        {/* Section Header */}
        <Reveal y={16} className="mx-auto mb-8 max-w-3xl space-y-3 text-center sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-600 dark:border-[#168bff]/30 dark:bg-[#168bff]/10 dark:text-[#8de7ff]">
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>My Work</span>
          </div>

          <h2
            id="projects-heading"
            className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl dark:text-white"
          >
            Featured{" "}
            <span className="bg-gradient-to-r from-[#168bff] via-sky-400 to-indigo-400 bg-clip-text text-transparent dark:from-[#8de7ff] dark:via-[#168bff] dark:to-indigo-400">
              Projects
            </span>
          </h2>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
            A collection of things I&apos;ve designed, developed, and brought to life.
          </p>
        </Reveal>

        {/* Vertical project list */}
        <div className="project-deck mx-auto w-full">
          {projectsData.map((project, index) => (
            <div
              key={project.id}
              id={`project-${project.id}`}
              className="project-deck__item scroll-mt-28"
              style={{ "--deck-index": index }}
              onMouseEnter={() => setActiveIndex(index)}
              onFocusCapture={() => setActiveIndex(index)}
            >
              <div className="project-deck__reveal">
                <ProjectCard
                  project={project}
                  index={index}
                  onViewCaseStudy={handleOpenCaseStudy}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Quick navigation (desktop/laptop) */}
        <div
          className="mt-8 hidden flex-wrap items-center justify-center gap-2 lg:flex"
          role="group"
          aria-label="Jump to a featured project"
        >
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-[#168bff]" aria-hidden="true" />
            Jump
          </span>
          {projectsData.map((project, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => focusProject(index)}
                aria-current={isSelected ? "true" : undefined}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168bff] ${
                  isSelected
                    ? "border-[#168bff]/60 bg-[#168bff]/15 text-sky-700 shadow-[0_0_20px_-6px_rgba(22,139,255,0.6)] dark:border-[#8de7ff]/50 dark:bg-[#168bff]/20 dark:text-[#8de7ff]"
                    : "border-slate-200/80 bg-slate-100/70 text-slate-600 hover:border-[#168bff]/40 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-[#168bff]/40 dark:hover:text-slate-200"
                }`}
              >
                <span className="opacity-70">{String(index + 1).padStart(2, "0")}</span>
                <span>{project.title}</span>
              </button>
            );
          })}
        </div>

        {/* GitHub Repository Callout */}
        <Reveal className="mt-10 text-center sm:mt-12">
          <div className="inline-flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm backdrop-blur-sm transition-colors duration-300 sm:flex-row sm:p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white shadow-md shadow-purple-500/20">
              <GithubIcon className="h-6 w-6" />
            </div>

            <div className="text-center sm:text-left">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Interested in exploring more source code?
              </h4>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                Check out more experimental repositories, component explorations, and daily commits on GitHub.
              </p>
            </div>

            {personalInfo.socials.github && (
              <a
                href={personalInfo.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 active:scale-[0.98] sm:ml-auto sm:text-sm dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <span>Visit GitHub Profile</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </Reveal>
        </div>
      </div>

      {/* Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        index={selectedIndex}
        onClose={handleCloseModal}
      />
    </section>
  );
}
