import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandDiamond } from './BrandMark';
import { Button } from './ui';
import { resolveBannerImage, resolveProductImages } from '../lib/media';

const SLIDE_INTERVAL = 4500;

const FALLBACK_CONFIG = [
  {
    eyebrow: 'Signature Edition',
    heading: 'Architecture of',
    accent: 'Pure Scent',
    description: 'Minimalist extraits, authentic sealed bottles, and honest decants composed for lasting presence.',
    href: '/collections/bestsellers',
    cta: 'Shop Bestsellers',
    source: 'featured',
    dark: true,
  },
  {
    eyebrow: 'For Him',
    heading: 'Quiet Power.',
    accent: 'Deep Wood.',
    description: 'Dry cedar, black pepper, smoked oud, and crisp coastal aquatics distilled for modern evenings.',
    href: '/collections/for-him',
    cta: 'Explore For Him',
    source: 'forHim',
    dark: false,
  },
  {
    eyebrow: 'For Her',
    heading: 'Luminous Form.',
    accent: 'White Petal.',
    description: 'Sheer magnolia, velvet rose, and skin-like musks shaped with architectural restraint.',
    href: '/collections/for-her',
    cta: 'Explore For Her',
    source: 'forHer',
    dark: true,
  },
  {
    eyebrow: 'Gift Sets',
    heading: 'Objects Made',
    accent: 'For Gifting',
    description: 'Monochrome discovery sleeves and curated sets ready to present on any occasion.',
    href: '/collections/gift-sets',
    cta: 'View Gift Sets',
    source: 'giftSets',
    dark: false,
  },
  {
    eyebrow: 'New Arrivals',
    heading: 'Fresh Pours',
    accent: 'On The Lane',
    description: 'Recent bottle releases and small-batch decants poured directly from sealed stock.',
    href: '/collections/new-arrivals',
    cta: 'Shop New In',
    source: 'newArrivals',
    dark: true,
  },
];

export default function HeroSlider({ slides = [], homeData = {} }) {
  const [active, setActive] = useState(0);
  const dragStartX = useRef(null);

  const items = useMemo(() => {
    const allProducts = [
      ...(homeData.featured || []),
      ...(homeData.bestsellers || []),
      ...(homeData.newArrivals || []),
      ...(homeData.forHim || []),
      ...(homeData.forHer || []),
      ...(homeData.giftSets || []),
    ]
      .map((p) => ({ ...p, images: resolveProductImages(p) }))
      .filter((p) => p?.images?.[0]?.url);

    const unique = allProducts.filter(
      (p, idx, arr) => arr.findIndex((x) => x.images[0].url === p.images[0].url) === idx
    );

    const used = new Set();

    return FALLBACK_CONFIG.map((cfg, i) => {
      const apiBanner = slides[i];
      const bannerImg = apiBanner ? resolveBannerImage(apiBanner) : null;
      const pool = (Array.isArray(homeData[cfg.source]) ? homeData[cfg.source] : []).map((p) => ({
        ...p,
        images: resolveProductImages(p),
      }));
      const prod = pool.find((p) => p?.images?.[0]?.url && !used.has(p.images[0].url));
      const fallback = unique.find((p) => !used.has(p.images[0].url));
      const image = bannerImg || prod?.images?.[0]?.url || fallback?.images?.[0]?.url;
      if (image) used.add(image);

      return {
        eyebrow: apiBanner?.eyebrow || cfg.eyebrow,
        heading: apiBanner?.title ? apiBanner.title : cfg.heading,
        accent: apiBanner?.title ? '' : cfg.accent,
        description: apiBanner?.subtitle || cfg.description,
        href: apiBanner?.href || cfg.href,
        cta: apiBanner?.ctaLabel || cfg.cta,
        image,
        dark: i % 2 === 0,
      };
    }).filter((s) => s.image);
  }, [slides, homeData]);

  const count = items.length;
  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(next, SLIDE_INTERVAL);
    return () => clearInterval(t);
  }, [count, next]);

  if (!count) return null;
  const current = items[active] || items[0];
  const isDark = current.dark;

  return (
    <section
      aria-label="Featured collections"
      data-lux="hero"
      className={`relative overflow-hidden border-b transition-colors duration-700 ${
        isDark
          ? 'border-white/10 bg-[#0a0a0a] text-white'
          : 'border-[#e3e3de] bg-[#f7f7f5] text-[#0a0a0a]'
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
        className={`orbit-slow pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border border-dashed opacity-15 ${
          isDark ? 'border-white' : 'border-[#0a0a0a]'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-px ${
          isDark ? 'bg-white/10' : 'bg-[#0a0a0a]/10'
        }`}
      />

      <div className="container-pad relative grid items-center gap-8 py-8 lg:min-h-[calc(88vh-4.5rem)] lg:grid-cols-2 lg:gap-16 lg:py-14">
        <div key={`copy-${active}`} className="relative z-10 flex flex-col justify-center">
          <p className={`eyebrow-label hero-reveal ${isDark ? 'text-white/60' : 'text-[#555550]'}`}>
            <span className="font-mono tracking-widest">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <BrandDiamond className="diamond-pulse h-1.5 w-1.5" />
            <span>{current.eyebrow}</span>
          </p>

          <h1
            className="hero-reveal mt-4 font-display text-[clamp(2.5rem,6.4vw,5.75rem)] font-normal leading-[0.98] tracking-[-0.01em] sm:mt-6"
            style={{ animationDelay: '90ms' }}
          >
            {current.heading}
            {current.accent && (
              <span className="block font-light italic opacity-80">{current.accent}</span>
            )}
          </h1>

          <p
            className={`hero-reveal mt-5 max-w-md text-sm leading-relaxed md:text-[15px] ${
              isDark ? 'text-white/65' : 'text-[#555550]'
            }`}
            style={{ animationDelay: '180ms' }}
          >
            {current.description}
          </p>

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
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition ${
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
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition ${
                    isDark
                      ? 'border-white/25 text-white hover:bg-white hover:text-[#0a0a0a]'
                      : 'border-[#0a0a0a]/25 text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
                  }`}
                >
                  →
                </button>
              </div>

              <div className="flex flex-1 max-w-[210px] items-center gap-2">
                {items.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setActive(idx)}
                    className={`relative h-[2px] flex-1 overflow-hidden transition-opacity ${
                      isDark ? 'bg-white/20' : 'bg-[#0a0a0a]/15'
                    }`}
                  >
                    {idx === active && (
                      <span
                        key={active}
                        className={`slide-progress-bar block h-full w-full ${
                          isDark ? 'bg-white' : 'bg-[#0a0a0a]'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
          <div
            className={`arch-corners relative border p-3 sm:p-4 ${
              isDark ? 'border-white/15 bg-white/[0.03]' : 'border-[#0a0a0a]/15 bg-white'
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141414] sm:aspect-[4/5] lg:aspect-[5/6]">
              <img
                key={`img-${active}`}
                src={current.image}
                alt={current.heading}
                className="hero-image-reveal hero-ken h-full w-full object-cover"
                draggable={false}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
              />
            </div>

            <div
              className={`mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] ${
                isDark ? 'text-white/55' : 'text-[#666661]'
              }`}
            >
              <span>AROMA LANE — ED. 0{active + 1}</span>
              <span>Authentic & Sealed</span>
            </div>
          </div>

          <Link
            to={current.href}
            aria-label="Shop featured"
            className={`float-subtle group absolute -bottom-5 -left-4 z-20 hidden h-24 w-24 items-center justify-center rounded-full border sm:flex md:-left-8 ${
              isDark
                ? 'border-white/30 bg-[#0a0a0a] text-white hover:bg-white hover:text-[#0a0a0a]'
                : 'border-[#0a0a0a]/30 bg-white text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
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
