import { useEffect, useRef } from 'react';

/**
 * Fixed full-viewport ultra-slow-motion 3D liquid gold water wave canvas.
 * Adapts seamlessly to Light and Dark themes behind all storefront sections.
 */
export default function LiquidGoldBackdrop({ isDark = false }) {
  const canvasRef = useRef(null);
  const darkRef = useRef(isDark);

  useEffect(() => {
    darkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let time = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawLiquidFold(w, h, i, count) {
      const dark = darkRef.current;
      const yBase = h * (0.14 + (i / count) * 0.78);
      const amp1 = 26 + (i % 3) * 10;
      const amp2 = 14 + (i % 2) * 8;
      const phase = i * 0.85;

      ctx.beginPath();
      ctx.moveTo(-20, h + 20);
      for (let x = -20; x <= w + 20; x += 16) {
        const y =
          yBase +
          Math.sin(x * 0.0032 + time * 0.35 + phase) * amp1 +
          Math.cos(x * 0.0058 - time * 0.22 + phase * 1.3) * amp2;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 20, h + 20);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, yBase - amp1 - 15, w * 0.45, yBase + 115);
      if (dark) {
        grad.addColorStop(0, `rgba(248, 223, 168, ${0.24 + (i % 2) * 0.08})`);
        grad.addColorStop(0.28, 'rgba(210, 165, 92, 0.34)');
        grad.addColorStop(0.65, 'rgba(138, 100, 48, 0.25)');
        grad.addColorStop(1, 'rgba(54, 46, 36, 0.28)');
      } else {
        grad.addColorStop(0, 'rgba(255, 246, 222, 0.65)');
        grad.addColorStop(0.25, 'rgba(226, 189, 122, 0.38)');
        grad.addColorStop(0.65, 'rgba(188, 144, 76, 0.24)');
        grad.addColorStop(1, 'rgba(248, 240, 226, 0.35)');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // Liquid surface light crest
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 16) {
        const y =
          yBase +
          Math.sin(x * 0.0032 + time * 0.35 + phase) * amp1 +
          Math.cos(x * 0.0058 - time * 0.22 + phase * 1.3) * amp2;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = dark
        ? 'rgba(255, 232, 182, 0.36)'
        : 'rgba(255, 250, 238, 0.85)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    function renderFrame() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const folds = 7;
      for (let i = 0; i < folds; i++) {
        drawLiquidFold(w, h, i, folds);
      }
      if (!reducedMotion) {
        time += 0.0065;
        raf = requestAnimationFrame(renderFrame);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
