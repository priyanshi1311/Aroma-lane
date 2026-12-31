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
      className={`relative overflow-hidden border-b backdrop-blur-[1px] transition-colors duration-700 ${
        isDark
          ? 'border-[#D4AF6A]/20 bg-[#0B0A09]/52 text-[#F2EDE4]'
          : 'border-[#9E7A48]/20 bg-[#FAF6EF]/48 text-[#181512]'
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
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-px ${
          isDark ? 'bg-[#D4AF6A]/15' : 'bg-[#191512]/10'
        }`}
      />

      <div className="container-pad relative grid items-center gap-6 py-6 sm:gap-8 sm:py-8 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-12">
        <div key={`copy-${safeActive}`} className="relative z-10 flex flex-col justify-center">
          <p className={`eyebrow-label hero-reveal ${isDark ? 'text-[#D4AF6A]' : 'text-[#8C4716]'}`}>
            <span className="font-mono tracking-widest">
              {String(safeActive + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <BrandDiamond className="diamond-pulse h-1.5 w-1.5" />
            <span>{current.eyebrow}</span>
          </p>

          <h1
            className="hero-reveal mt-3 font-display text-[2.1rem] font-normal leading-[1.02] tracking-[-0.01em] sm:mt-5 sm:text-5xl lg:text-[clamp(2.8rem,5.6vw,5.25rem)]"
            style={{ animationDelay: '90ms' }}
          >
            {current.heading}
          </h1>

          {current.description && (
            <p
              className={`hero-reveal mt-3 max-w-md text-xs leading-relaxed sm:mt-5 sm:text-sm md:text-[15px] ${
                isDark ? 'text-white/65' : 'text-[#555550]'
              }`}
              style={{ animationDelay: '180ms' }}
            >
              {current.description}
            </p>
          )}

          <div
            className="hero-reveal mt-5 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4"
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
                isDark ? 'text-white/75 hover:text-white' : 'text-[#0a0a0a]/75 hover:text-[#0a0a0a]'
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
                      ? 'border-white/25 text-white hover:bg-white hover:text-[#0a0a0a]'
                      : 'border-[#0a0a0a]/25 text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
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
                      ? 'border-white/25 text-white hover:bg-white hover:text-[#0a0a0a]'
                      : 'border-[#0a0a0a]/25 text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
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
                      isDark ? 'bg-white/20' : 'bg-[#0a0a0a]/15'
                    }`}
                  >
                    {idx === safeActive && (
                      <span
                        key={safeActive}
                        className={`slide-progress-bar block h-full w-full rounded-full ${
                          isDark ? 'bg-[#D4AF6A]' : 'bg-[#191512]'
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
                className="hero-image-reveal hero-ken h-full w-full object-cover"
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
              className={`mt-2.5 flex items-center justify-end gap-4 text-[10px] uppercase tracking-[0.24em] ${
                isDark ? 'text-[#D4AF6A]/85' : 'text-[#6E6357]'
              }`}
            >
              <span>ED. 0{safeActive + 1}</span>
              <span>Authentic & Sealed</span>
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
                className="hero-image-reveal h-full w-full scale-[2.25] object-cover transition-transform duration-700 group-hover:scale-[2.45]"
                draggable={false}
              />
              {/* 3D glass bevel sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/65"
              />
              <span className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5EFE6] drop-shadow">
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
