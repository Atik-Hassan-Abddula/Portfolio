"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

// Hydration-safe mount flag: false on the server and during hydration, then
// true on the client. Reduced-motion markup only changes after the initial
// render, so server and client output always match.
const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

function useHydrated() {
  return useSyncExternalStore(
    subscribeToMount,
    getMountedSnapshot,
    getServerMountedSnapshot
  );
}

/**
 * CinematicVideo — decorative, muted, looping background video.
 *
 * - `eager` videos (Hero) attach their source immediately.
 * - Non-eager videos (About) wait until they are near the viewport, so the
 *   page does not download media the visitor may never reach.
 * - The wrapper is always pointer-events-none and aria-hidden, so video layers
 *   can never block navigation or controls.
 * - Under prefers-reduced-motion (or a media error) the optional `fallback`
 *   is rendered instead of the video.
 *
 * Props:
 *   src            — public path, e.g. "/hero.mp4"
 *   poster         — lightweight first-frame image shown immediately
 *   className      — wrapper classes (position/size live with the caller)
 *   videoClassName — extra classes for the <video> element
 *   eager          — attach the source immediately instead of lazy-loading
 *   preload        — override the native preload hint
 *   fallback       — node rendered when video is unavailable/reduced motion
 */
export default function CinematicVideo({
  src,
  poster,
  className = "",
  videoClassName = "",
  eager = false,
  preload,
  fallback = null,
}) {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();
  const reducedMotion = hydrated && prefersReducedMotion;

  // Lazy source attachment: only start fetching when the panel is close.
  useEffect(() => {
    if (eager || shouldLoad || reducedMotion) return undefined;

    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, shouldLoad, reducedMotion]);

  // Autoplay is normally handled by the attribute, but calling play() after
  // the lazy mount covers browsers that ignore autoplay on inserted nodes.
  useEffect(() => {
    if (!shouldLoad || reducedMotion || failed) return undefined;

    const video = videoRef.current;
    if (!video) return undefined;

    const playback = video.play();
    if (playback && typeof playback.catch === "function") {
      playback.catch(() => {
        // Muted autoplay can still be rejected by a user/OS policy.
        // The first decoded frame remains visible as a graceful static state.
      });
    }

    return undefined;
  }, [shouldLoad, reducedMotion, failed]);

  if (reducedMotion || failed) {
    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className={`pointer-events-none relative ${className}`}
      >
        {poster ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${poster})` }}
          />
        ) : null}
        {fallback}
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none relative ${className}`}
    >
      {/* Poster paints on the very first frame, before any video byte is
          decoded, so the hero never flashes empty. */}
      {poster ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${poster})` }}
        />
      ) : null}
      {shouldLoad ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload={preload ?? (eager ? "auto" : "metadata")}
          fetchPriority={eager ? "high" : undefined}
          onLoadedData={() => setReady(true)}
          onError={() => setFailed(true)}
          className={`relative h-full w-full object-contain transition-opacity ${
            eager ? "duration-300" : "duration-1000"
          } ${ready ? "opacity-100" : "opacity-0"} ${videoClassName}`}
        />
      ) : null}
    </div>
  );
}
