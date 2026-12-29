import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandDiamond } from './BrandMark';
import { Button } from './ui';
import { resolveBannerImage, resolveProductImages } from '../lib/media';

const SLIDE_INTERVAL = 3000;

function isLightBanner(b) {
  const hay = `${b?.image || ''} ${b?.href || ''} ${b?.title || ''}`.toLowerCase();
  return hay.includes('petal') || hay.includes('for-her') || hay.includes('floral');
}

const FALLBACK_CONFIG = [
  {
    eyebrow: 'Signature Edition',
    heading: 'Architecture of Pure Scent',
    description: 'Minimalist extraits, authentic sealed bottles, and honest decants composed for lasting presence.',
    href: '/collections/bestsellers',
    cta: 'Shop Bestsellers',
    source: 'featured',
  },
];

export default function HeroSlider({ slides = [], homeData = {} }) {
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef(null);

  // 100% Backend-driven: render every active hero banner from /admin/banners directly.
  const items = useMemo(() => {
    const activeBanners = (slides || []).filter((b) => b?.active !== false && b?.image);
    if (activeBanners.length > 0) {
      return activeBanners.map((b, i) => ({
        id: b._id || i,
        eyebrow: b.eyebrow || 'AROMA LANE',
        heading: b.title || 'Signature Collection',
        description: b.subtitle || '',
        href: b.href || '/collections/bestsellers',
        cta: b.ctaLabel || 'Explore Collection',
        image: resolveBannerImage(b),
        dark: !isLightBanner(b),
      }));
    }

    const fallbackProd = (homeData.featured || homeData.bestsellers || [])
      .map((p) => ({ ...p, images: resolveProductImages(p) }))
      .find((p) => p?.images?.[0]?.url);

    return fallbackProd
      ? [{ ...FALLBACK_CONFIG[0], image: fallbackProd.images[0].url, dark: true }]
      : [];
  }, [slides, homeData]);

  const count = items.length;
  const safeActive = count > 0 ? active % count : 0;
  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(next, SLIDE_INTERVAL);
    return () => clearInterval(t);
  }, [count, next, paused]);

  if (!count) return null;
  const current = items[safeActive] || items[0];
  const isDark = current.dark;

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 10 });
    setGlare({ x: (px + 0.5) * 100, y: (py + 0.5) * 100, opacity: 1 });
  }

  return (
    <section
      aria-label="Featured collections"
      data-lux="hero"
      className={`relative overflow-hidden border-b transition-colors duration-700 ${
        isDark
          ? 'border-[#C59B5F]/20 bg-[radial-gradient(ellipse_at_top_right,_rgba(107,35,48,0.28),_#1B1412_62%)] text-[#FAF7F2]'
          : 'border-[#E6DDD0] bg-[radial-gradient(ellipse_at_top_right,_rgba(197,155,95,0.18),_#F6EFE6_65%)] text-[#1B1412]'
      }`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => {
        dragStartX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (dragStartX.current === null) return;
        const delta = e.clientX - dragStartX.current;
        if (delta > 50) prev();
        else if (delta < -50) next();
        dragStartX.current = null;
      }}
    >
      {/* Ambient rotating architectural halo */}
      <div
        aria-hidden="true"
        className={`orbit-slow pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border border-dashed opacity-25 ${
          isDark ? 'border-[#C59B5F]' : 'border-[#9E7438]'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-px ${
          isDark ? 'bg-[#C59B5F]/15' : 'bg-[#1B1412]/10'
        }`}
      />

      <div className="container-pad relative grid items-center gap-8 py-8 lg:min-h-[calc(88vh-4.5rem)] lg:grid-cols-2 lg:gap-16 lg:py-14">
        <div key={`copy-${safeActive}`} className="relative z-10 flex flex-col justify-center">
          <p className={`eyebrow-label hero-reveal ${isDark ? 'text-[#C59B5F]' : 'text-[#9E7438]'}`}>
            <span className="font-mono tracking-widest">
              {String(safeActive + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <BrandDiamond className="diamond-pulse h-1.5 w-1.5" />
            <span>{current.eyebrow}</span>
          </p>

          <h1
            className="hero-reveal mt-4 font-display text-[clamp(2.5rem,6.4vw,5.5rem)] font-normal leading-[0.98] tracking-[-0.01em] sm:mt-6"
            style={{ animationDelay: '90ms' }}
          >
            {current.heading}
          </h1>

          {current.description && (
            <p
              className={`hero-reveal mt-5 max-w-md text-sm leading-relaxed md:text-[15px] ${
                isDark ? 'text-white/65' : 'text-[#555550]'
              }`}
              style={{ animationDelay: '180ms' }}
            >
              {current.description}
            </p>
          )}

          <div
            className="hero-reveal mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: '260ms' }}
          >
            <Link to={current.href}>
              <Button variant={isDark ? 'secondary' : 'primary'} className="px-8 py-3.5">
                {current.cta} →
              </Button>
            </Link>
            <Link
              to="/collections/decants-minis"
              className={`ink-link text-[11px] font-medium uppercase tracking-[0.22em] ${
                isDark ? 'text-[#FAF7F2]/80 hover:text-[#C59B5F]' : 'text-[#1B1412]/80 hover:text-[#9E7438]'
              }`}
            >
              Try Decants
            </Link>
          </div>

          {count > 1 && (
            <div className="hero-reveal mt-10 flex items-center gap-5" style={{ animationDelay: '320ms' }}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous slide"
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'border-[#C59B5F]/35 text-[#FAF7F2] hover:border-[#C59B5F] hover:bg-[#C59B5F] hover:text-[#1B1412]'
                      : 'border-[#1B1412]/25 text-[#1B1412] hover:bg-[#1B1412] hover:text-[#FAF7F2]'
                  }`}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'border-[#C59B5F]/35 text-[#FAF7F2] hover:border-[#C59B5F] hover:bg-[#C59B5F] hover:text-[#1B1412]'
                      : 'border-[#1B1412]/25 text-[#1B1412] hover:bg-[#1B1412] hover:text-[#FAF7F2]'
                  }`}
                >
                  →
                </button>
              </div>

              <div className="flex flex-1 max-w-[220px] items-center gap-2">
                {items.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setActive(idx)}
                    className={`relative h-[3px] flex-1 overflow-hidden rounded-full transition-opacity ${
                      isDark ? 'bg-white/20' : 'bg-[#1B1412]/15'
                    }`}
                  >
                    {idx === safeActive && (
                      <span
                        key={safeActive}
                        className={`slide-progress-bar block h-full w-full rounded-full ${
                          isDark ? 'bg-[#C59B5F]' : 'bg-[#1B1412]'
                        }`}
                        style={{ animationPlayState: paused ? 'paused' : 'running' }}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive 3D Tilt + Dynamic Specular Spotlight + Glossy Sheen Perfume Showcase */}
        <div
          className="relative mx-auto w-full max-w-[540px] lg:max-w-none"
          style={{ perspective: '1200px' }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            setTilt({ x: 0, y: 0 });
            setGlare((g) => ({ ...g, opacity: 0 }));
          }}
        >
          {/* Floating ambient champagne & burgundy aura */}
          <div
            aria-hidden="true"
            className="float-subtle pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#C59B5F]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="float-subtle pointer-events-none absolute -bottom-10 -left-6 h-48 w-48 rounded-full bg-[#6B2330]/20 blur-3xl"
            style={{ animationDelay: '1.8s' }}
          />

          <div
            className={`relative rounded-2xl border p-3 transition-transform duration-300 ease-out sm:p-4 ${
              isDark
                ? 'border-[#C59B5F]/25 bg-white/[0.04] shadow-[0_24px_70px_rgba(0,0,0,0.5)]'
                : 'border-[#E6DDD0] bg-white shadow-[0_24px_60px_rgba(27,20,18,0.12)]'
            }`}
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              key={`sheen-${safeActive}`}
              className={`perfume-sheen perfume-sheen-active relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:aspect-[4/5] lg:aspect-[5/6] ${
                isDark ? 'bg-[#1B1412]' : 'bg-[#F6EFE6]'
              }`}
            >
              <img
                key={`img-${safeActive}`}
                src={current.image}
                alt={current.heading}
                className="hero-image-reveal hero-ken h-full w-full object-cover"
                draggable={false}
              />
              {/* Interactive pointer specular spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: glare.opacity,
                  background: `radial-gradient(circle 240px at ${glare.x}% ${glare.y}%, rgba(255, 240, 212, 0.22), transparent 70%)`,
                }}
              />
              {/* Seamless edge-blend vignette matching the hero background */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${
                  isDark
                    ? 'bg-gradient-to-t from-[#1B1412]/55 via-transparent to-[#1B1412]/15 shadow-[inset_0_0_48px_rgba(27,20,18,0.45)]'
                    : 'bg-gradient-to-t from-[#F6EFE6]/35 via-transparent to-[#F6EFE6]/10 shadow-[inset_0_0_32px_rgba(246,239,230,0.45)]'
                }`}
              />
            </div>

            <div
              className={`mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] ${
                isDark ? 'text-[#C59B5F]/80' : 'text-[#6B6058]'
              }`}
            >
              <span>AROMA LANE — ED. 0{safeActive + 1}</span>
              <span>Authentic & Sealed</span>
            </div>
          </div>

          <Link
            to={current.href}
            aria-label="Shop featured"
            className={`float-subtle group absolute -bottom-5 -left-4 z-20 hidden h-24 w-24 items-center justify-center rounded-full border sm:flex md:-left-8 ${
              isDark
                ? 'border-[#C59B5F]/50 bg-[#1B1412] text-[#FAF7F2] hover:bg-[#C59B5F] hover:text-[#1B1412]'
                : 'border-[#C59B5F]/60 bg-[#FAF7F2] text-[#1B1412] hover:bg-[#1B1412] hover:text-[#FAF7F2]'
            } shadow-2xl transition-colors duration-300`}
          >
            <svg
              viewBox="0 0 100 100"
              className="spin-slow absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] opacity-45"
            >
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeDasharray="10 6"
              />
            </svg>
            <span className="text-center text-[9px] font-medium uppercase leading-tight tracking-[0.22em]">
              Shop<br />Now ↗
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
