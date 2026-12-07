"use client";

import { Film } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import CinematicVideo from "@/components/CinematicVideo";

// ============================================================
// ABOUT — TEXT FIRST, FULL-WIDTH VIDEO SECOND
// All editorial content renders cleanly above the full-width
// 16:9 reel, aligned with Hero's boundaries and free of zoom.
// ============================================================

const TECH_STACK = [
  "MongoDB",
  "Express.js",
  "React.js",
  "Node.js",
  "Next.js",
  "TypeScript",
];

function AboutVideoFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050b16]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(22,139,255,0.1),transparent_65%)]"
      />
      <Film className="relative h-6 w-6 text-sky-300/40" aria-hidden="true" />
    </div>
  );
}

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-white pb-10 pt-8 text-slate-900 transition-colors duration-500 sm:pb-14 sm:pt-10 lg:pb-16 lg:pt-12 dark:bg-[#05070f] dark:text-slate-100"
    >
      {/* ===== Editorial content above the video ===== */}
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_0%,rgba(139,92,246,0.1),transparent_56%),radial-gradient(ellipse_at_6%_72%,rgba(22,139,255,0.08),transparent_52%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)] [background-size:88px_88px] [mask-image:radial-gradient(ellipse_at_50%_18%,black_5%,transparent_78%)]" />
        </div>

        <div className="relative z-10 w-full px-4 pb-2 pt-2 sm:px-6 sm:pt-4 md:px-10 lg:px-12 wide:px-20">
          {/* ===== Introduction ===== */}
          <Reveal y={18}>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.85)]"
              />
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.34em] text-sky-700 dark:text-sky-300">
                GET TO KNOW ME
              </p>
            </div>

            <h2
              id="about-heading"
              className="mt-4 text-[clamp(2.25rem,6vw,4.75rem)] font-black leading-[0.95] tracking-[-0.045em] text-slate-900 sm:mt-5 dark:text-white"
            >
              About{" "}
              <span className="bg-[linear-gradient(100deg,#075985_0%,#0369a1_35%,#2563eb_70%,#4f46e5_100%)] bg-clip-text text-transparent dark:bg-[linear-gradient(100deg,#dff7ff_0%,#8de7ff_35%,#3fb0ff_70%,#168bff_100%)]">
                Me
              </span>
            </h2>

            <p className="mt-4 max-w-4xl text-[clamp(1.15rem,2.4vw,2rem)] font-semibold leading-[1.3] tracking-[-0.02em] text-slate-700 dark:text-slate-200">
              Turning Ideas Into{" "}
              <span className="bg-[linear-gradient(100deg,#0e7490_0%,#0284c7_50%,#2563eb_100%)] bg-clip-text text-transparent dark:bg-[linear-gradient(100deg,#c9f6ff_0%,#8de7ff_50%,#3fb0ff_100%)]">
                Digital Experiences.
              </span>
            </p>

            <p className="mt-5 max-w-[72ch] text-[15px] leading-[1.85] text-slate-600 sm:mt-6 sm:text-base lg:text-[17px] dark:text-slate-300/85">
              I&apos;m Atik Hassan, a{" "}
              <span className="font-medium text-sky-700 dark:text-sky-200">
                MERN Stack Developer
              </span>{" "}
              passionate about creating{" "}
              <span className="font-medium text-slate-900 dark:text-slate-100">
                modern, responsive, and user-friendly
              </span>{" "}
              web applications. I enjoy solving real-world problems, exploring
              new technologies, and continuously improving my development
              skills through practical projects.
            </p>
          </Reveal>

          {/* ===== My tech stack ===== */}
          <Reveal y={16} delay={0.05} className="mt-10 sm:mt-12">
            <div className="border-t border-slate-200 pt-7 sm:pt-8 dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-4">
                <h3 className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.32em] text-slate-700 dark:text-slate-300">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                  />
                  MY TECH STACK
                </h3>
                <span
                  aria-hidden="true"
                  className="h-px min-w-10 flex-1 bg-gradient-to-r from-sky-500/30 via-slate-300 to-transparent dark:from-sky-400/25 dark:via-white/[0.07]"
                />
              </div>

              <ul className="mt-5 flex flex-wrap gap-2.5">
                {TECH_STACK.map((tech) => (
                  <li key={tech}>
                    <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-50 px-4 py-2 text-[12px] font-medium tracking-[0.01em] text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-500/50 hover:bg-sky-100 hover:text-slate-900 hover:shadow-[0_10px_24px_-14px_rgba(2,132,199,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-[13px] dark:border-[#168bff]/20 dark:bg-[#06111f] dark:text-slate-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] dark:hover:border-[#168bff]/45 dark:hover:bg-[#081a30] dark:hover:text-white dark:hover:shadow-[0_10px_24px_-14px_rgba(22,139,255,0.7)]">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-sky-400/80"
                      />
                      {tech}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* ===== Personal development details ===== */}
          <Reveal y={16} delay={0.1} className="mt-10 sm:mt-12">
            <dl className="grid border-t border-slate-200 sm:grid-cols-2 dark:border-white/[0.08]">
              <div className="py-6 sm:py-7 sm:pr-12 lg:pr-20 xl:pr-28">
                <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.32em] text-slate-500 sm:text-[10px]">
                  MY FOCUS
                </dt>
                <dd className="mt-3 text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-slate-100">
                  Full-Stack Development
                </dd>
              </div>

              <div className="border-t border-slate-200 py-6 sm:border-l sm:border-t-0 sm:py-7 sm:pl-12 lg:pl-20 xl:pl-28 dark:border-white/[0.08]">
                <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.32em] text-slate-500 sm:text-[10px]">
                  MY APPROACH
                </dt>
                <dd className="mt-3 text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-slate-100">
                  Problem Solving &amp; Continuous Learning
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>

      {/* ===== Full-width cinematic banner below the text, aligned with the About content ===== */}
      <div className="mt-6 w-full px-4 sm:mt-8 sm:px-6 md:px-10 lg:px-12 wide:px-20">
        <div className="relative aspect-video w-full overflow-hidden">
          <CinematicVideo
            src="/about.mp4"
            preload="metadata"
            className="aspect-video w-full"
            videoClassName="object-center"
            fallback={<AboutVideoFallback />}
          />
        </div>
      </div>
    </section>
  );
}
