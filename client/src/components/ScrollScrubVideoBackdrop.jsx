import { useEffect, useRef } from 'react';

/**
 * Full-viewport continuously looping background video at a gentle slow-motion pace.
 */
export default function ScrollScrubVideoBackdrop({ isDark = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      video.pause();
      return;
    }

    const startSlowPlayback = () => {
      video.playbackRate = 1.05;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };

    video.addEventListener('loadedmetadata', startSlowPlayback);
    startSlowPlayback();

    return () => {
      video.removeEventListener('loadedmetadata', startSlowPlayback);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <video
        ref={videoRef}
        src="/videos/atelier-scroll.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="h-full w-full scale-[1.14] object-cover object-center brightness-[1.28] contrast-[1.08]"
      />
      {/* Balanced readability veil so text stays sharp while video remains clearly visible */}
      <div
        className={`absolute inset-0 transition-colors duration-200 ${
          isDark ? 'bg-[#0E0C0A]/58' : 'bg-[#FAF7F2]/72'
        }`}
      />
    </div>
  );
}
