import { useEffect, useRef } from 'react';

/**
 * Full-viewport scroll-driven background video.
 * Stays paused when idle and scrubs smoothly forward/backward as the user scrolls.
 */
export default function ScrollScrubVideoBackdrop({ isDark = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let targetTime = 0;
    let rafId = 0;
    let active = false;

    const syncTargetFromScroll = () => {
      if (!video.duration || Number.isNaN(video.duration)) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const cycle = (progress * 2) % 2;
      const wave = cycle <= 1 ? cycle : 2 - cycle;
      targetTime = wave * Math.max(0, video.duration - 0.05);
    };

    const tick = () => {
      if (!video.duration || Number.isNaN(video.duration)) {
        active = false;
        return;
      }
      const diff = targetTime - video.currentTime;
      if (Math.abs(diff) > 0.01) {
        video.currentTime += diff * 0.38;
        rafId = requestAnimationFrame(tick);
      } else {
        video.currentTime = targetTime;
        active = false;
      }
    };

    const onScroll = () => {
      if (reducedMotion) return;
      syncTargetFromScroll();
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onLoaded = () => {
      video.pause();
      syncTargetFromScroll();
      video.currentTime = targetTime;
    };

    video.pause();
    video.addEventListener('loadedmetadata', onLoaded);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (video.readyState >= 1) onLoaded();

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener('loadedmetadata', onLoaded);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <video
        ref={videoRef}
        src="/videos/atelier-scroll.mp4"
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover"
      />
      {/* Soft readability veil matching Light / Dark theme */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark ? 'bg-[#1a1714]/55' : 'bg-white/55'
        }`}
      />
    </div>
  );
}
