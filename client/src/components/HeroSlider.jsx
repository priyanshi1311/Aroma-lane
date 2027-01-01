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
    if (count < 2) return;
    const t = setInterval(next, SLIDE_INTERVAL);
    return () => clearInterval(t);
  }, [count, next]);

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
      className={`relative overflow-hidden border-b transition-colors duration-200 ${
        isDark
          ? 'border-[#E0BC80]/25 bg-[#0E0C0A]/45 text-[#FFF9F0]'
          : 'border-[#886126]/20 bg-[#FAF7F2]/40 text-[#171310]'
      }`}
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
        className={`orbit-slow pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border border-dashed opacity-20 ${
          isDark ? 'border-[#D4AF6A]' : 'border-[#8C4716]'
        }`}
      />
      {/* Adaptive directional scrim behind hero text so copy stays crisp without graying out the photography */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-[#0E0C0A]/88 via-[#0E0C0A]/58 to-transparent'
            : 'bg-gradient-to-r from-[#FAF7F2]/92 via-[#FAF7F2]/65 to-transparent'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-px ${
          isDark ? 'bg-[#E0BC80]/18' : 'bg-[#171310]/12'
        }`}
      />

      <div className="container-pad relative grid items-center gap-6 py-6 sm:gap-8 sm:py-8 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-12">
        <div key={`copy-${safeActive}`} className="relative z-10 flex flex-col justify-center">
          <p className={`eyebrow-label ${isDark ? 'text-[#E0BC80]' : 'text-[#886126]'}`}>
            <span className="font-mono tracking-widest">
              {String(safeActive + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <BrandDiamond className="diamond-pulse h-1.5 w-1.5" />
            <span>{current.eyebrow}</span>
          </p>

          <h1 className={`mt-3 font-display text-[2.1rem] font-normal leading-[1.02] tracking-[-0.01em] sm:mt-5 sm:text-5xl lg:text-[clamp(2.8rem,5.6vw,5.25rem)] ${isDark ? 'text-[#FFF9F0]' : 'text-[#171310]'}`}>
            {current.heading}
          </h1>

          {current.description && (
            <p
              className={`mt-3 max-w-md text-sm leading-relaxed sm:mt-5 sm:text-base ${
                isDark ? 'text-[#D6CEC3]' : 'text-[#514940]'
              }`}
            >
              {current.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
            <Link to={current.href}>
              <Button variant={isDark ? 'secondary' : 'primary'} className="px-8 py-3.5 font-semibold">
                {current.cta} →
              </Button>
            </Link>
            <Link
              to="/collections/decants-minis"
              className={`ink-link text-xs font-semibold uppercase tracking-[0.18em] ${
                isDark ? 'text-[#F5EFE6] hover:text-[#E0BC80]' : 'text-[#211B16] hover:text-[#886126]'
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
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition-all duration-200 hover:scale-105 ${
                    isDark
                      ? 'border-[#F5EFE6]/45 bg-[#1A1612]/70 text-[#FFF9F0] hover:bg-[#E0BC80] hover:text-[#171310]'
                      : 'border-[#171310]/40 bg-white/80 text-[#171310] hover:bg-[#171310] hover:text-[#FFF9F0]'
                  }`}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition-all duration-200 hover:scale-105 ${
                    isDark
                      ? 'border-[#F5EFE6]/45 bg-[#1A1612]/70 text-[#FFF9F0] hover:bg-[#E0BC80] hover:text-[#171310]'
                      : 'border-[#171310]/40 bg-white/80 text-[#171310] hover:bg-[#171310] hover:text-[#FFF9F0]'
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
                    className={`relative h-1 flex-1 overflow-hidden rounded-full transition-colors ${
                      isDark ? 'bg-[#F5EFE6]/35' : 'bg-[#171310]/28'
                    }`}
                  >
                    {idx === safeActive && (
                      <span
                        key={safeActive}
                        className={`slide-progress-bar block h-full w-full rounded-full ${
                          isDark ? 'bg-[#E0BC80]' : 'bg-[#171310]'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Enlarged 3D Tilt + Golden Aura + Specular Spotlight Showcase */}
        <div
          className="relative mx-auto mb-6 w-full max-w-[290px] sm:mb-0 sm:max-w-[430px] lg:max-w-[500px]"
          style={{ perspective: '1200px' }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            setTilt({ x: 0, y: 0 });
            setGlare((g) => ({ ...g, opacity: 0 }));
          }}
        >
          {/* Pulsing golden & amber ambient halos */}
          <div
            aria-hidden="true"
            className="float-subtle pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-[#D4AF6A]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="float-subtle pointer-events-none absolute -bottom-8 -left-6 h-44 w-44 rounded-full bg-[#8C4716]/20 blur-3xl"
            style={{ animationDelay: '1.8s' }}
          />
          <div
            aria-hidden="true"
            className="orbit-slow pointer-events-none absolute -inset-3 rounded-[28px] border border-dashed border-[#D4AF6A]/30"
          />

          <div
            className={`relative rounded-2xl border p-2.5 transition-transform duration-300 ease-out sm:p-3 ${
              isDark
                ? 'border-[#D4AF6A]/30 bg-[#191512]/75 shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-md'
                : 'border-[#E4DACB] bg-white/85 shadow-[0_24px_60px_rgba(25,21,18,0.12)] backdrop-blur-md'
            }`}
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              key={`sheen-${safeActive}`}
              className={`perfume-sheen perfume-sheen-active relative aspect-[4/4.2] w-full overflow-hidden rounded-xl ${
                isDark ? 'bg-[#12100E]' : 'bg-[#F7F2EA]'
              }`}
            >
              <img
                key={`img-${safeActive}`}
                src={current.image}
                alt={current.heading}
                className="hero-ken h-full w-full object-cover"
                draggable={false}
              />
              {/* Floating glass pill badge */}
              <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-[#D4AF6A]/40 bg-[#12100E]/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F5EFE6] backdrop-blur-md">
                {current.eyebrow}
              </div>
              {/* Interactive pointer specular spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: glare.opacity,
                  background: `radial-gradient(circle 220px at ${glare.x}% ${glare.y}%, rgba(255, 240, 212, 0.26), transparent 70%)`,
                }}
              />
              {/* Seamless edge-blend vignette matching the hero background */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${
                  isDark
                    ? 'bg-gradient-to-t from-[#12100E]/55 via-transparent to-[#12100E]/15 shadow-[inset_0_0_40px_rgba(18,16,14,0.45)]'
                    : 'bg-gradient-to-t from-[#F7F2EA]/35 via-transparent to-[#F7F2EA]/10 shadow-[inset_0_0_28px_rgba(247,242,234,0.45)]'
                }`}
              />
            </div>

            <div
              className={`mt-2.5 flex items-center justify-end gap-3 pl-24 text-[10px] uppercase tracking-[0.2em] sm:pl-44 ${
                isDark ? 'text-[#D4AF6A]/85' : 'text-[#6E6357]'
              }`}
            >
              <span>ED. 0{safeActive + 1}</span>
              <span className="hidden sm:inline">Authentic & Sealed</span>
            </div>
          </div>

          {/* Enlarged 3D Floating Macro Detail Card */}
          <Link
            to={current.href}
            aria-label={`Zoomed 3D view of ${current.heading}`}
            className={`group absolute -bottom-5 -left-3 z-20 block h-24 w-24 overflow-hidden rounded-2xl border-2 p-1 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:scale-105 sm:-bottom-8 sm:-left-8 sm:h-44 sm:w-44 sm:p-1.5 md:-left-14 md:h-52 md:w-52 ${
              isDark
                ? 'border-[#D4AF6A]/75 bg-[#12100E]/90 shadow-[0_32px_70px_rgba(0,0,0,0.85)] ring-1 ring-inset ring-white/20'
                : 'border-[#D4AF6A]/85 bg-white/95 shadow-[0_28px_60px_rgba(25,21,18,0.28)] ring-1 ring-inset ring-white/60'
            }`}
            style={{
              transform: `perspective(900px) rotateX(${tilt.x * 1.35}deg) rotateY(${tilt.y * 1.35 - 6}deg) translateZ(42px)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <img
                key={`zoom-${safeActive}`}
                src={current.image}
                alt=""
                className="h-full w-full scale-[2.25] object-cover transition-transform duration-700 group-hover:scale-[2.45]"
                draggable={false}
              />
              {/* 3D glass bevel sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <span className="absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-full border border-[#E0BC80]/45 bg-[#0E0C0A]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFF9F0] shadow-md backdrop-blur-sm">
                <span>Detail 3D</span>
                <span>↗</span>
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
