"use client";

import CinematicVideo from "@/components/CinematicVideo";
import { Reveal } from "@/components/motion/Reveal";
import StarlightName from "@/components/StarlightName";

const ROLE_LABEL = "MERN STACK DEVELOPER";
const STACK = ["MongoDB", "Express.js", "React.js", "Node.js"];

// Hero-scoped frame typography. The name's starlight styles live in
// StarlightName so the mobile About instance can reuse them exactly.
const HERO_CSS = `
/* ---- Responsive hero frame -------------------------------------------
   Full-width hero frame aligned with the parent container. The 9.5vw display
   size tops out at 8.5rem, and the smaller labels scale fluidly. */
.hero-content {
  width: 100%;
  min-width: 0;
  /* Vertical rhythm lives here; horizontal gutters stay rail-safe on md+. */
  padding-block: clamp(4.5rem, 12svh, 6rem);
}

.hero-display {
  max-width: 100%;
  font-size: clamp(3.4rem, 9.5vw, 8.5rem);
}

.hero-role {
  font-size: clamp(0.625rem, 2.7vw, 0.6875rem);
}

.hero-stack {
  font-size: clamp(0.5625rem, 2.5vw, 0.625rem);
}
`;

export default function Hero() {
  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-slate-100 text-slate-900 dark:bg-[#04060f] dark:text-white"
    >
      <style>{HERO_CSS}</style>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-full">
          <CinematicVideo
            src="/hero.mp4"
            poster="/hero-poster.jpg"
            eager
            className="aspect-video w-full"
            videoClassName="object-center"
          />
        </div>
      </div>

      {/* Cinematic scrim: keeps mobile centered text and desktop right-aligned name legible without darkening the subject. Light mode uses a frosted pale scrim over the same footage. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,250,252,0.6)_0%,rgba(241,245,249,0.52)_55%,rgba(248,250,252,0.74)_100%)] md:bg-[linear-gradient(90deg,rgba(248,250,252,0.4)_0%,rgba(248,250,252,0.46)_38%,rgba(248,250,252,0.66)_68%,rgba(248,250,252,0.84)_100%)] dark:bg-[linear-gradient(180deg,rgba(3,7,18,0.34)_0%,rgba(3,7,18,0.48)_55%,rgba(3,7,18,0.68)_100%)] dark:md:bg-[linear-gradient(90deg,rgba(3,7,18,0.12)_0%,rgba(3,7,18,0.2)_38%,rgba(3,7,18,0.52)_68%,rgba(3,7,18,0.74)_100%)]"
      />

      <div className="hero-content relative z-10 flex w-full flex-col items-center px-4 text-center sm:px-6 md:items-end md:px-10 md:text-right lg:px-12 wide:px-20">
        {/* Desktop hero name. On mobile the same wordmark lives in About. */}
        <Reveal
          trigger="load"
          y={22}
          duration={1.15}
          delay={0.1}
          className="relative z-[3] hidden max-w-full md:block"
        >
          <StarlightName className="hero-display text-center font-black uppercase leading-[0.86] tracking-[0.09em] md:text-right" />
        </Reveal>

        <Reveal
          trigger="load"
          y={14}
          duration={0.9}
          delay={0.42}
          className="hidden max-w-full md:block"
        >
          <p className="hero-role mt-6 font-mono font-semibold uppercase tracking-[0.26em] text-sky-700 sm:mt-8 sm:tracking-[0.3em] dark:text-[#bfeaff]">
            {ROLE_LABEL}
          </p>

          <p className="hero-stack mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono tracking-[0.12em] text-slate-600/85 sm:tracking-[0.14em] md:justify-end dark:text-slate-300/75">
            {STACK.map((tech, index) => (
              <span key={tech} className="inline-flex items-center gap-2">
                {tech}
                {index < STACK.length - 1 && (
                  <span aria-hidden="true" className="text-sky-600/60 dark:text-[#8edfff]/60">
                    ·
                  </span>
                )}
              </span>
            ))}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
