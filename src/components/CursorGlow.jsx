"use client";

import { useEffect, useRef } from "react";

/**
 * CursorGlow — one soft, colorful glow that follows the real pointer.
 *
 * - A single fixed, pointer-events-none layer with two gradient spans:
 *   a fast core and a slower, blurred trail. Nothing else is rendered.
 * - Pointer moves only update refs; positions are eased inside one rAF
 *   loop that stops as soon as the glow settles or fades out.
 * - Disabled for touch/coarse pointers and prefers-reduced-motion.
 * - The native system cursor is never hidden or replaced.
 */

const CORE_EASE = 18;
const TRAIL_EASE = 6;
const IDLE_DELAY_MS = 700;
const FADE_MS = 650;

export default function CursorGlow() {
  const layerRef = useRef(null);
  const coreRef = useRef(null);
  const trailRef = useRef(null);

  useEffect(() => {
    const layer = layerRef.current;
    const core = coreRef.current;
    const trail = trailRef.current;
    if (!layer || !core || !trail) return undefined;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let enabled = finePointer.matches && !reducedMotion.matches;
    let frameId = null;
    let disposed = false;
    let lastTime = 0;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let coreX = targetX;
    let coreY = targetY;
    let trailX = targetX;
    let trailY = targetY;

    let speed = 0;
    let lastMoveAt = 0;
    let pointerActive = false;

    const hide = () => {
      core.style.opacity = "0";
      trail.style.opacity = "0";
      layer.style.visibility = "hidden";
    };

    const stop = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      lastTime = 0;
    };

    const frame = (now) => {
      frameId = null;
      if (disposed || !enabled) return;

      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      const coreEase = 1 - Math.exp(-CORE_EASE * dt);
      const trailEase = 1 - Math.exp(-TRAIL_EASE * dt);

      coreX += (targetX - coreX) * coreEase;
      coreY += (targetY - coreY) * coreEase;
      trailX += (targetX - trailX) * trailEase;
      trailY += (targetY - trailY) * trailEase;

      const idleFor = now - lastMoveAt;
      let opacity = 0;
      if (pointerActive) {
        opacity =
          idleFor < IDLE_DELAY_MS
            ? 1
            : Math.max(0, 1 - (idleFor - IDLE_DELAY_MS) / FADE_MS);
      }

      // Faster movement stretches the glow a little; it never gets bright.
      const boost = Math.min(0.55, speed * 0.011);
      speed *= Math.exp(-4 * dt);

      core.style.transform = `translate3d(${coreX.toFixed(2)}px, ${coreY.toFixed(
        2
      )}px, 0) scale(${(1 + boost * 0.45).toFixed(3)})`;
      core.style.opacity = opacity.toFixed(3);

      trail.style.transform = `translate3d(${trailX.toFixed(
        2
      )}px, ${trailY.toFixed(2)}px, 0) scale(${(1 + boost).toFixed(3)})`;
      trail.style.opacity = (opacity * (0.5 + boost * 0.5)).toFixed(3);

      const settled =
        Math.abs(targetX - coreX) < 0.4 &&
        Math.abs(targetY - coreY) < 0.4 &&
        Math.abs(targetX - trailX) < 0.4 &&
        Math.abs(targetY - trailY) < 0.4 &&
        opacity <= 0.001;

      if (settled) {
        lastTime = 0;
        core.style.opacity = "0";
        trail.style.opacity = "0";
        return;
      }

      frameId = window.requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!enabled || disposed) return;
      if (frameId === null) frameId = window.requestAnimationFrame(frame);
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;

      const dx = event.clientX - targetX;
      const dy = event.clientY - targetY;
      speed = Math.min(64, Math.hypot(dx, dy));

      targetX = event.clientX;
      targetY = event.clientY;
      lastMoveAt = performance.now();
      pointerActive = true;
      layer.style.visibility = "visible";
      wake();
    };

    const onPointerOut = (event) => {
      if (event.relatedTarget) return;
      pointerActive = false;
      wake();
    };

    const onBlur = () => {
      pointerActive = false;
      wake();
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else wake();
    };

    const onPreferenceChange = () => {
      enabled = finePointer.matches && !reducedMotion.matches;
      if (!enabled) {
        stop();
        hide();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);
    finePointer.addEventListener("change", onPreferenceChange);
    reducedMotion.addEventListener("change", onPreferenceChange);

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      finePointer.removeEventListener("change", onPreferenceChange);
      reducedMotion.removeEventListener("change", onPreferenceChange);
      hide();
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" className="cursor-glow">
      <span ref={trailRef} className="cursor-glow__trail" />
      <span ref={coreRef} className="cursor-glow__core" />
    </div>
  );
}
