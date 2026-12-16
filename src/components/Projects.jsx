"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { FolderGit2, ArrowUpRight, Layers, ChevronLeft, ChevronRight } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";
import { projectsData, personalInfo } from "@/data/portfolioData";
import { GithubIcon } from "@/components/Icons";
import { Reveal } from "@/components/motion/Reveal";

const TOTAL = projectsData.length;
const STEP_ANGLE = 360 / TOTAL; // degrees between cards on the orbit
const SCROLL_VH_PER_STEP = 72; // scroll distance per project transition

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeAngle(angle) {
  // keep angle in [-180, 180] for shortest-path depth/opacity decisions
  let a = ((angle % 360) + 360) % 360;
  if (a > 180) a -= 360;
  return a;
}

/**
 * Projects — scroll-driven 3D circular orbit showcase.
 *
 * The section uses a tall "runway" with a sticky viewport. As the user scrolls
 * through the runway, the orbit rotates and each project card comes to the
 * front in order. When the runway ends, the sticky releases naturally and the
 * page continues to the next section (no scroll hijack, no infinite loop).
 *
 * Card transforms are written directly to the DOM for performance. React state
 * only changes when the active project index changes or the modal opens.
 */
export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktopOrbit, setIsDesktopOrbit] = useState(false);
  const [mobileIndex, setMobileIndex] = useState(0);

  const sectionRef = useRef(null);
  const runwayRef = useRef(null);
  const stickyRef = useRef(null);
  const sceneRef = useRef(null);
  const cardRefs = useRef([]);
  const mobileTrackRef = useRef(null);
  const progressRef = useRef(0);
  const activeIndexRef = useRef(0);
  const rafRef = useRef(0);

  const handleOpenCaseStudy = useCallback((project) => {
    const idx = projectsData.findIndex((p) => p.id === project.id);
    setSelectedIndex(idx >= 0 ? idx : 0);
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  // Respect prefers-reduced-motion (matches the rest of the site: guard on mount).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    if (mq.addEventListener) mq.addEventListener("change", apply);
    else mq.addListener(apply);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", apply);
      else mq.removeListener(apply);
    };
  }, []);

  // Desktop gets the 3D orbit; tablet/mobile get a touch-friendly carousel.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => setIsDesktopOrbit(mq.matches);
    apply();
    if (mq.addEventListener) mq.addEventListener("change", apply);
    else mq.addListener(apply);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", apply);
      else mq.removeListener(apply);
    };
  }, []);

  const getRadius = useCallback(() => {
    const scene = sceneRef.current;
    const width = scene ? scene.offsetWidth : 340;
    // Keep cards spaced around the circle without colliding.
    // For N cards, chord = 2R*sin(pi/N). We want chord ~= cardWidth + gap.
    const minRadius = width * 0.95;
    const maxRadius = width * 1.45;
    const ideal = (width + 48) / (2 * Math.sin(Math.PI / TOTAL));
    return clamp(ideal, minRadius, maxRadius);
  }, []);

  const applyOrbit = useCallback(
    (progress) => {
      const radius = getRadius();
      const rotation = progress * (TOTAL - 1) * STEP_ANGLE;
      const nextActive = clamp(Math.round(progress * (TOTAL - 1)), 0, TOTAL - 1);

      for (let i = 0; i < cardRefs.current.length; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const angle = i * STEP_ANGLE - rotation;
        const norm = normalizeAngle(angle);
        const abs = Math.abs(norm);
        // Depth cue: front card is fully present, side/back cards recede.
        const depth = Math.cos((norm * Math.PI) / 180); // 1 front, -1 back
        const isFront = abs < STEP_ANGLE / 2;
        const opacity = clamp(0.28 + 0.72 * Math.max(depth, 0), 0.18, 1);
        const scale = 0.78 + 0.22 * Math.max(depth, 0);
        const lift = (1 - Math.max(depth, 0)) * 18;
        const blur = abs < 8 ? 0 : clamp((abs - 20) / 55, 0, 1.6);
        const zIndex = Math.round(100 + depth * 100);

        el.style.transform = `translate3d(-50%, -50%, 0) rotateY(${angle}deg) translateZ(${radius}px) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(zIndex);
        el.style.filter = isFront
          ? "none"
          : `saturate(${0.45 + 0.35 * Math.max(depth, 0)}) brightness(${0.62 + 0.28 * Math.max(depth, 0)}) blur(${blur}px)`;
        el.style.pointerEvents = isFront ? "auto" : "none";
        el.dataset.active = isFront ? "true" : "false";
        el.setAttribute("aria-hidden", isFront ? "false" : "true");

        // Drive the electric border on the actual card element.
        const card = el.querySelector(".project-card");
        if (card) card.dataset.inView = isFront ? "true" : "false";
      }

      // Keep the counter/progress fill in sync without React state.
      const fill = runwayRef.current?.querySelector("[data-orbit-progress]");
      if (fill) fill.style.transform = `scaleX(${0.08 + progress * 0.92})`;
      const counter = runwayRef.current?.querySelector("[data-orbit-counter]");
      if (counter) counter.textContent = `${String(nextActive + 1).padStart(2, "0")} / ${String(TOTAL).padStart(2, "0")}`;
      const name = runwayRef.current?.querySelector("[data-orbit-name]");
      if (name) name.textContent = projectsData[nextActive]?.title ?? "";

      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }
    },
    [getRadius]
  );

  const updateFromScroll = useCallback(() => {
    rafRef.current = 0;
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;

    // Reduced motion: no scroll-driven transform.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = "";
        el.style.opacity = "";
        el.style.zIndex = "";
        el.style.filter = "";
        el.style.pointerEvents = "";
        el.dataset.active = "true";
        el.setAttribute("aria-hidden", "false");
        const card = el.querySelector(".project-card");
        if (card) card.dataset.inView = "true";
      });
      return;
    }

    const runwayRect = runway.getBoundingClientRect();
    const stickyHeight = sticky.offsetHeight;
    const scrollable = Math.max(1, runway.offsetHeight - stickyHeight);
    // Progress 0 when runway top hits viewport top, 1 when runway bottom hits sticky bottom.
    const scrolled = clamp(-runwayRect.top, 0, scrollable);
    const progress = clamp(scrolled / scrollable, 0, 1);
    progressRef.current = progress;
    applyOrbit(progress);
  }, [applyOrbit]);

  const requestUpdate = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(updateFromScroll);
  }, [updateFromScroll]);

  useEffect(() => {
    if (reducedMotion || !isDesktopOrbit) {
      // Clear any inline orbit transforms so non-orbit layouts are clean.
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = "";
        el.style.opacity = "";
        el.style.zIndex = "";
        el.style.filter = "";
        el.style.pointerEvents = "";
        el.dataset.active = "true";
        el.setAttribute("aria-hidden", "false");
        const card = el.querySelector(".project-card");
        if (card) card.dataset.inView = "true";
      });
      return undefined;
    }

    // Initial layout after mount/fonts.
    requestUpdate();
    const t1 = window.setTimeout(requestUpdate, 60);
    const t2 = window.setTimeout(requestUpdate, 220);

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    const lenis = window.__lenis;
    if (lenis && typeof lenis.on === "function") lenis.on("scroll", requestUpdate);

    // Re-measure after preloader reveals the page.
    const onPreloaderDone = () => requestUpdate();
    window.addEventListener("portfolio:preloader-done", onPreloaderDone);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("portfolio:preloader-done", onPreloaderDone);
      if (lenis && typeof lenis.off === "function") lenis.off("scroll", requestUpdate);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [reducedMotion, isDesktopOrbit, requestUpdate]);

  // Scroll the page so the runway reaches the progress for a given project.
  const focusProject = useCallback((index) => {
    const clampedIndex = clamp(index, 0, TOTAL - 1);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches;

    if (prefersReduced || !desktop) {
      setMobileIndex(clampedIndex);
      activeIndexRef.current = clampedIndex;
      setActiveIndex(clampedIndex);
      const card = cardRefs.current[clampedIndex];
      if (card && !desktop) {
        card.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest", inline: "center" });
      } else if (card) {
        card.scrollIntoView({ behavior: "auto", block: "center" });
      }
      return;
    }

    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;
    const scrollable = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
    const targetProgress = TOTAL <= 1 ? 0 : clampedIndex / (TOTAL - 1);
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const targetY = runwayTop + scrollable * targetProgress;

    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  const stepBy = useCallback(
    (delta) => {
      const next = clamp(activeIndexRef.current + delta, 0, TOTAL - 1);
      focusProject(next);
    },
    [focusProject]
  );

  // Keep mobile index in sync when user swipes the carousel.
  useEffect(() => {
    if (isDesktopOrbit) return undefined;
    const track = mobileTrackRef.current;
    if (!track) return undefined;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const children = Array.from(track.children);
        if (!children.length) return;
        const trackRect = track.getBoundingClientRect();
        const center = trackRect.left + trackRect.width / 2;
        let best = 0;
        let bestDist = Infinity;
        children.forEach((child, i) => {
          const r = child.getBoundingClientRect();
          const c = r.left + r.width / 2;
          const d = Math.abs(c - center);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });
        if (best !== activeIndexRef.current) {
          activeIndexRef.current = best;
          setActiveIndex(best);
          setMobileIndex(best);
        }
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [isDesktopOrbit]);

  const runwayHeight =
    reducedMotion || !isDesktopOrbit
      ? undefined
      : `calc(100svh + ${(TOTAL - 1) * SCROLL_VH_PER_STEP}svh)`;

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative overflow-x-clip bg-white py-12 text-slate-900 transition-colors duration-500 dark:bg-[#050814] dark:text-white sm:py-16 lg:py-20"
    >
      {/* Ambient Electric Blue / Indigo Glows */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-[130px] dark:bg-[#168bff]/14" />
        <div className="absolute -right-32 top-1/2 h-96 w-96 rounded-full bg-indigo-500/10 blur-[130px] dark:bg-indigo-600/14" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-sky-400/10 blur-[120px] dark:bg-sky-500/10" />
        <div className="absolute left-1/2 top-[45%] h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-violet-500/8 blur-[140px] dark:bg-violet-500/10" />
      </div>

      <div className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-12 wide:px-20">
        <div className="mx-auto max-w-[1320px]">
          {/* Section Header */}
          <Reveal y={16} className="mx-auto mb-8 max-w-3xl space-y-3 text-center sm:mb-10">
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
              A curated orbit of products I&apos;ve designed, engineered, and shipped.
            </p>
          </Reveal>

          {!isDesktopOrbit ? (
            /* Mobile/tablet: touch-friendly carousel (no forced 3D orbit) */
            <div className="mx-auto max-w-5xl">
              <div className="mb-4 flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                    Project Showcase
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {projectsData[mobileIndex]?.title}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-sky-700 dark:text-[#8de7ff]">
                    {`${String(mobileIndex + 1).padStart(2, "0")} / ${String(TOTAL).padStart(2, "0")}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => focusProject(mobileIndex - 1)}
                    aria-label="Show previous project"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition-all duration-200 hover:border-sky-400/50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168bff] active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => focusProject(mobileIndex + 1)}
                    aria-label="Show next project"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition-all duration-200 hover:border-sky-400/50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168bff] active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={mobileTrackRef}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5"
                aria-label="Project cards"
                style={{ scrollPaddingInline: "0.5rem" }}
              >
                {projectsData.map((project, index) => (
                  <div
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className="w-[88%] shrink-0 snap-center sm:w-[74%] md:w-[62%]"
                  >
                    <div className="h-full min-h-[460px] sm:min-h-[500px]">
                      <ProjectCard
                        project={project}
                        index={index}
                        isFront={index === mobileIndex}
                        onViewCaseStudy={handleOpenCaseStudy}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex justify-center gap-2">
                {projectsData.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    aria-label={`Go to ${project.title}`}
                    aria-current={index === mobileIndex ? "true" : undefined}
                    onClick={() => focusProject(index)}
                    className={`h-2.5 rounded-full transition-all duration-200 ${
                      index === mobileIndex
                        ? "w-7 bg-[#168bff]"
                        : "w-2.5 bg-slate-300 hover:bg-sky-400 dark:bg-white/20 dark:hover:bg-sky-400/70"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Desktop/laptop: scroll-driven 3D orbit */
            <div
              ref={runwayRef}
              className="projects-orbit-runway"
              style={runwayHeight ? { height: runwayHeight } : undefined}
            >
              <div ref={stickyRef} className="projects-orbit-sticky">
                {/* Orbit HUD */}
                <div className="mx-auto mb-4 flex max-w-5xl items-center justify-between gap-4 px-1">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                      Project Showcase
                    </p>
                    <p
                      data-orbit-name
                      className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-100 sm:text-base"
                    >
                      {projectsData[0]?.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      data-orbit-counter
                      className="font-mono text-[11px] font-semibold tracking-[0.2em] text-sky-700 dark:text-[#8de7ff]"
                    >
                      {`01 / ${String(TOTAL).padStart(2, "0")}`}
                    </span>
                    <div className="hidden items-center gap-1.5 sm:flex">
                      <button
                        type="button"
                        onClick={() => stepBy(-1)}
                        aria-label="Show previous project"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition-all duration-200 hover:border-sky-400/50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168bff] active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#168bff]/50 dark:hover:text-[#8de7ff]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepBy(1)}
                        aria-label="Show next project"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition-all duration-200 hover:border-sky-400/50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168bff] active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#168bff]/50 dark:hover:text-[#8de7ff]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress rail */}
                <div className="mx-auto mb-5 max-w-5xl px-1">
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
                    <div
                      data-orbit-progress
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#168bff] via-sky-400 to-indigo-400 shadow-[0_0_18px_rgba(22,139,255,0.55)]"
                      style={{ transform: "scaleX(0.08)" }}
                    />
                  </div>
                </div>

                <div className="projects-orbit-stage" aria-live="polite">
                  <div className="projects-orbit-floor" aria-hidden="true" />

                  <div ref={sceneRef} className="projects-orbit-scene">
                    {projectsData.map((project, index) => (
                      <div
                        key={project.id}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        className="projects-orbit-card"
                        data-active={index === 0 ? "true" : "false"}
                        aria-hidden={index === 0 ? "false" : "true"}
                        style={{
                          // Initial SSR-friendly placement; JS refines on mount.
                          transform: `translate3d(-50%, -50%, 0) rotateY(${index * STEP_ANGLE}deg) translateZ(320px)`,
                        }}
                      >
                        <div className="projects-orbit-card__inner">
                          <ProjectCard
                            project={project}
                            index={index}
                            isFront={index === activeIndex}
                            onViewCaseStudy={handleOpenCaseStudy}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="projects-orbit-hint mt-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                  <span className="hidden sm:inline">Scroll to rotate the orbit</span>
                  <span className="sm:hidden">Scroll to explore projects</span>
                </p>
              </div>
            </div>
          )}

          {/* Quick navigation */}
          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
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
