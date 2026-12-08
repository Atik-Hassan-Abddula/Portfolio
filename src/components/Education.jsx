"use client";

import {
  BookOpen,
  GraduationCap,
  Languages,
  Megaphone,
  Monitor,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { educationData, certificationsData } from "@/data/portfolioData";

// ============================================================
// EDUCATION — "HOLOGRAPHIC TIMELINE"
// A glowing vertical spine threads every milestone: alternating
// glass panels from md up, a left-anchored rail on mobile.
// Records come from the existing data source; English Speaking
// is declared locally because portfolioData is also read by
// ResumeModal and must not change here.
// ============================================================

const diploma = educationData.find((e) => e.id === "diploma-cse");
const ssc = educationData.find((e) => e.id === "ssc");
const computerOperation = certificationsData.find(
  (c) => c.id === "computer-operation"
);
const digitalMarketing = certificationsData.find(
  (c) => c.id === "digital-marketing"
);

const TIMELINE = [
  {
    num: "01",
    title: diploma?.degree ?? "Diploma in Computer Science & Engineering (CSE)",
    label: "Status",
    value: diploma?.status ?? "Currently Studying",
    Icon: GraduationCap,
  },
  {
    num: "02",
    title: ssc?.degree ?? "Secondary School Certificate (SSC)",
    label: "Status",
    value: ssc?.period ?? "Completed",
    Icon: BookOpen,
  },
  {
    num: "03",
    title: computerOperation?.title ?? "Computer Operation — Level 3",
    label: "Level",
    value: "Level 3",
    Icon: Monitor,
  },
  {
    num: "04",
    title: digitalMarketing?.title ?? "Digital Marketing — Level 3",
    label: "Level",
    value: "Level 3",
    Icon: Megaphone,
  },
  {
    num: "05",
    title: "English Speaking",
    label: "Level",
    value: "Intermediate",
    Icon: Languages,
  },
];

function TimelineNode({ Icon }) {
  return (
    <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#168bff]/50 bg-white shadow-[0_0_0_4px_rgba(22,139,255,0.08),0_0_22px_-4px_rgba(22,139,255,0.65)] dark:border-[#168bff]/55 dark:bg-[#061027] dark:shadow-[0_0_0_4px_rgba(22,139,255,0.12),0_0_22px_-4px_rgba(22,139,255,0.7)]">
      <span
        aria-hidden="true"
        className="edu-node-glow absolute inset-0 rounded-full"
      />
      <span
        aria-hidden="true"
        className="absolute inset-[3px] rounded-full bg-gradient-to-br from-sky-400/20 to-indigo-500/15"
      />
      <Icon
        className="relative h-[17px] w-[17px] text-sky-600 dark:text-[#8de7ff]"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function TimelineCard({ item }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.45)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-[#168bff]/50 hover:shadow-[0_22px_50px_-24px_rgba(22,139,255,0.45)] motion-reduce:transform-none motion-reduce:transition-none dark:border-[#168bff]/20 dark:bg-[#071129]/70 dark:shadow-[0_20px_44px_-28px_rgba(2,6,23,0.95),inset_0_1px_0_rgba(141,231,255,0.06)] dark:hover:border-[#168bff]/55 dark:hover:shadow-[0_24px_54px_-22px_rgba(22,139,255,0.4)]">
      {/* Holographic sheen */}
      <span
        aria-hidden="true"
        className="edu-card-sheen pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-500 group-hover:opacity-100 dark:opacity-80"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-sky-600/50 dark:text-[#8de7ff]/40">
            {item.num}
          </span>
          <span className="shrink-0 rounded-full border border-sky-500/25 bg-sky-500/[0.08] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-sky-700 dark:border-[#168bff]/30 dark:bg-[#168bff]/10 dark:text-[#8de7ff]">
            {item.label}: {item.value}
          </span>
        </div>

        <h3 className="mt-3 break-words text-sm font-semibold leading-snug text-slate-900 sm:text-[15px] dark:text-slate-100">
          {item.title}
        </h3>
      </div>
    </div>
  );
}

export default function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative scroll-mt-20 overflow-hidden bg-slate-50 py-16 text-slate-900 transition-colors duration-500 dark:bg-[#04081a] dark:text-white sm:py-20 lg:py-24"
    >
      {/* Ambient holographic light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/[0.08] blur-[120px] dark:bg-[#168bff]/12" />
        <div className="absolute -left-40 top-1/3 h-80 w-80 rounded-full bg-sky-500/[0.06] blur-[120px]" />
        <div className="absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-violet-500/[0.07] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 md:px-10 lg:px-12 wide:px-20">
        {/* ===== Section header ===== */}
        <Reveal y={14} className="mx-auto mb-12 max-w-2xl space-y-3 text-center sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/[0.08] px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-sky-600 dark:border-sky-400/25 dark:bg-sky-400/[0.08] dark:text-sky-300">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>MY EDUCATION</span>
          </div>

          <h2
            id="education-heading"
            className="text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white"
          >
            Education &amp;{" "}
            <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 bg-clip-text text-transparent dark:from-sky-300 dark:via-indigo-200 dark:to-violet-300">
              Learning Journey
            </span>
          </h2>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Every step of learning shapes my journey.
          </p>
        </Reveal>

        {/* ===== Holographic timeline ===== */}
        <div className="relative mx-auto max-w-5xl">
          {/* Glowing spine */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-5 top-2 w-px bg-gradient-to-b from-transparent via-[#168bff]/60 to-transparent shadow-[0_0_14px_rgba(22,139,255,0.45)] md:left-1/2 md:-translate-x-1/2"
          />

          <ol className="relative space-y-8 md:space-y-10">
            {TIMELINE.map((item, index) => {
              const isLeft = index % 2 === 0;

              return (
                <li
                  key={item.num}
                  className="group relative pl-16 md:grid md:grid-cols-2 md:gap-x-20 md:pl-0"
                >
                  {/* Timeline node */}
                  <span className="absolute left-0 top-0 z-10 md:left-1/2 md:-translate-x-1/2">
                    <TimelineNode Icon={item.Icon} />
                  </span>

                  {/* Connector line */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-10 top-5 h-px w-6 bg-gradient-to-r from-[#168bff]/60 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 md:w-10 ${
                      isLeft
                        ? "md:left-auto md:right-1/2 md:bg-gradient-to-l"
                        : "md:left-1/2"
                    }`}
                  />

                  <Reveal
                    x={isLeft ? -32 : 32}
                    y={0}
                    duration={1.05}
                    delay={index * 0.04}
                    className={isLeft ? "md:col-start-1" : "md:col-start-2"}
                  >
                    <TimelineCard item={item} />
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="sr-only">
          Diploma in Computer Science &amp; Engineering (CSE) — Status:
          Currently Studying. SSC — Status: Completed. Computer Operation —
          Level 3. Digital Marketing — Level 3. English Speaking — Level:
          Intermediate.
        </p>
      </div>
    </section>
  );
}
