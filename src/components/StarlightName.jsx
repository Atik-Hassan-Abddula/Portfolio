"use client";

import { personalInfo } from "@/data/portfolioData";

// Shared starlight typography for the ATIK HASSAN name. The Hero renders it on
// desktop and the About section renders the same component on mobile, so the
// Electric Blue fill, glow underlay, shimmer and sparkles stay identical.
// The gradient is clipped to the real glyphs; the glow lives on a separate
// underlay so it never washes out the fill. Motion is CSS-only.
const STARLIGHT_CSS = `
.starlight-name {
  color: #168bff;
}

.starlight-word {
  position: relative;
  z-index: 1;
  isolation: isolate;
  display: block;
  width: fit-content;
  margin-inline: auto;
}

@media (min-width: 768px) {
  .starlight-word {
    margin-left: auto;
    margin-right: 0;
  }
}

/* Luminous underlay: layered white, ice-blue and violet text shadows behind
   the gradient glyphs. Keeps the glow visible without dulling the fill. */
.starlight-word::before {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  z-index: -1;
  color: transparent;
  -webkit-text-fill-color: transparent;
  text-shadow:
    0 0 1px rgba(211, 242, 255, 0.8),
    0 0 10px rgba(141, 231, 255, 0.45),
    0 0 24px rgba(22, 139, 255, 0.65),
    0 0 46px rgba(22, 139, 255, 0.4),
    0 0 72px rgba(82, 107, 255, 0.42),
    0 0 120px rgba(82, 107, 255, 0.3),
    0 16px 40px rgba(2, 6, 23, 0.55);
  pointer-events: none;
}

@supports ((-webkit-background-clip: text) or (background-clip: text)) {
  .starlight-fill {
    background-image: linear-gradient(
      178deg,
      #8de7ff 0%,
      #3fb0ff 12%,
      #168bff 26%,
      #168bff 64%,
      #526bff 88%
    );
    background-repeat: no-repeat;
    background-size: 100% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
  }

  .starlight-shine {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: block;
    color: transparent;
    -webkit-text-fill-color: transparent;
    background-image: linear-gradient(
      104deg,
      transparent 22%,
      rgba(22, 139, 255, 0.35) 33%,
      rgba(141, 231, 255, 0.95) 44%,
      rgba(214, 247, 255, 1) 50%,
      rgba(141, 231, 255, 0.95) 57%,
      rgba(82, 107, 255, 0.55) 67%,
      transparent 78%
    );
    background-repeat: no-repeat;
    background-size: 220% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    text-shadow: none;
    pointer-events: none;
    opacity: 0;
    animation: starlight-shimmer 7.5s ease-in-out infinite;
  }

  .starlight-word:nth-child(2) .starlight-shine {
    animation-delay: 0.45s;
  }

  /* Light theme: deeper glyph gradient over pale surfaces. */
  html:not(.dark) .starlight-fill {
    background-image: linear-gradient(
      178deg,
      #075985 0%,
      #0369a1 14%,
      #0284c7 32%,
      #168bff 66%,
      #4f46e5 100%
    );
  }
}

/* Light theme: a quieter, darker halo keeps the name crisp on pale surfaces. */
html:not(.dark) .starlight-word::before {
  text-shadow:
    0 0 1px rgba(255, 255, 255, 0.9),
    0 0 12px rgba(56, 189, 248, 0.35),
    0 0 28px rgba(22, 139, 255, 0.3),
    0 0 54px rgba(82, 107, 255, 0.18),
    0 10px 26px rgba(15, 23, 42, 0.16);
}

@keyframes starlight-shimmer {
  0% {
    background-position: 140% 0;
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  34% {
    background-position: -40% 0;
    opacity: 1;
  }
  46% {
    background-position: -40% 0;
    opacity: 0;
  }
  100% {
    background-position: -40% 0;
    opacity: 0;
  }
}

.starlight-sparkle {
  position: absolute;
  z-index: 2;
  width: var(--sparkle-size, 10px);
  height: var(--sparkle-size, 10px);
  background: radial-gradient(
    circle at 50% 50%,
    #eafcff 0%,
    #bdefff 22%,
    #8de7ff 45%,
    rgba(22, 139, 255, 0.85) 66%,
    rgba(82, 107, 255, 0.5) 80%,
    transparent 88%
  );
  clip-path: polygon(
    50% 0%,
    58% 42%,
    100% 50%,
    58% 58%,
    50% 100%,
    42% 58%,
    0% 50%,
    42% 42%
  );
  filter:
    drop-shadow(0 0 4px rgba(214, 247, 255, 0.9))
    drop-shadow(0 0 12px rgba(22, 139, 255, 0.85));
  opacity: 0;
  animation: starlight-twinkle var(--sparkle-duration, 7s) ease-in-out infinite;
  animation-delay: var(--sparkle-delay, 0s);
  pointer-events: none;
}

@keyframes starlight-twinkle {
  0%,
  100% {
    opacity: var(--sparkle-rest, 0.16);
    transform: scale(0.55) rotate(0deg);
  }
  7% {
    opacity: 0.95;
    transform: scale(0.9) rotate(25deg);
  }
  13% {
    opacity: 1;
    transform: scale(1.08) rotate(45deg);
  }
  22% {
    opacity: 0.55;
    transform: scale(0.85) rotate(70deg);
  }
  27% {
    opacity: 0.95;
    transform: scale(1.02) rotate(90deg);
  }
  38% {
    opacity: 0.22;
    transform: scale(0.55) rotate(120deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .starlight-shine,
  .starlight-sparkle {
    animation: none;
    opacity: 0;
  }
}
`;

const SPARKLES = [
  {
    className: "left-[2%] top-[-20px]",
    size: "13px",
    delay: "-1.4s",
    duration: "6.5s",
  },
  {
    className: "right-[-22px] top-[2%]",
    size: "9px",
    delay: "-3.1s",
    duration: "7.5s",
  },
  {
    className: "right-[3%] bottom-[-22px]",
    size: "15px",
    delay: "-4.8s",
    duration: "8.5s",
  },
  {
    className: "left-[-20px] bottom-[16%]",
    size: "8px",
    delay: "-0.7s",
    duration: "7s",
  },
];

/**
 * StarlightName — the ATIK HASSAN wordmark.
 *
 * Props:
 *   as               — heading element (default h1)
 *   className        — typography classes for the heading
 *   wrapperClassName — extra classes for the relative sparkle container
 *   id               — optional heading id
 *   sparkles         — render the twinkling star accents (default true)
 */
export default function StarlightName({
  as: Tag = "h1",
  className = "",
  wrapperClassName = "",
  id,
  sparkles = true,
}) {
  const nameParts = personalInfo.name.trim().split(/\s+/);
  const firstName = (nameParts[0] || "Atik").toUpperCase();
  const lastName = (nameParts.slice(1).join(" ") || "Hassan").toUpperCase();

  return (
    <>
      <style>{STARLIGHT_CSS}</style>

      <div className={`relative w-fit max-w-full ${wrapperClassName}`}>
        {sparkles &&
          SPARKLES.map((sparkle) => (
            <span
              key={sparkle.className}
              aria-hidden="true"
              className={`starlight-sparkle ${sparkle.className}`}
              style={{
                "--sparkle-size": sparkle.size,
                "--sparkle-delay": sparkle.delay,
                "--sparkle-duration": sparkle.duration,
              }}
            />
          ))}

        <Tag
          id={id}
          aria-label={personalInfo.name}
          className={`starlight-name ${className}`}
        >
          <span className="starlight-word" data-text={firstName}>
            <span className="starlight-fill">{firstName}</span>
            <span aria-hidden="true" className="starlight-shine">
              {firstName}
            </span>
          </span>
          <span className="starlight-word" data-text={lastName}>
            <span className="starlight-fill">{lastName}</span>
            <span aria-hidden="true" className="starlight-shine">
              {lastName}
            </span>
          </span>
        </Tag>
      </div>
    </>
  );
}
