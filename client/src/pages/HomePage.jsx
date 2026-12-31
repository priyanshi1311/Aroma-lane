import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { inr } from '../lib/api';
import {
  resolveBannerImage,
  resolveBrandImage,
  resolveCollectionImage,
  resolveProductImages,
  resolveStoryImage,
} from '../lib/media';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';
import ScrollAtmosphere from '../components/ScrollAtmosphere';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, SectionHeading, Spinner } from '../components/ui';
import {
  DiscoveryFlightSection,
  ScentLayeringSection,
} from '../components/AtelierSections';
import useLuxuryHomeMotion from '../hooks/useLuxuryHomeMotion';

function SwipeRow({ children, dark = false }) {
  const rowRef = useRef(null);
  const pan = (dir) => {
    if (!rowRef.current) return;
    const step = Math.max(280, rowRef.current.clientWidth * 0.72);
    rowRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-end gap-2">
        <span className={`mr-1 font-mono text-[10px] uppercase tracking-[0.22em] ${dark ? 'text-[#D4AF6A]/75' : 'text-[#666661]'}`}>
          Swipe →
        </span>
        <button
          type="button"
          onClick={() => pan(-1)}
          aria-label="Scroll left"
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition ${
            dark
              ? 'border-[#D4AF6A]/45 bg-[#191512]/80 text-[#F5EFE6] hover:bg-[#D4AF6A] hover:text-[#12100E]'
              : 'border-[#D4AF6A]/55 bg-white/90 text-[#191512] hover:bg-[#D4AF6A] hover:text-[#12100E]'
          }`}
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => pan(1)}
          aria-label="Scroll right"
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition ${
            dark
              ? 'border-[#D4AF6A]/45 bg-[#191512]/80 text-[#F5EFE6] hover:bg-[#D4AF6A] hover:text-[#12100E]'
              : 'border-[#D4AF6A]/55 bg-white/90 text-[#191512] hover:bg-[#D4AF6A] hover:text-[#12100E]'
          }`}
        >
          →
        </button>
      </div>
      <div
        ref={rowRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scroll-smooth no-scrollbar sm:gap-5"
      >
        {children}
      </div>
    </div>
  );
}

export default function HomePage() {
  const rootRef = useRef(null);
  const quotesRef = useRef(null);
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const scrollQuotes = (dir) => {
    if (!quotesRef.current) return;
    const step = Math.max(280, quotesRef.current.clientWidth * 0.72);
    quotesRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useLuxuryHomeMotion(rootRef, Boolean(data && !data.error));

  useEffect(() => {
    let alive = true;
    let timer;
    const load = async (retriesLeft = 2) => {
      try {
        const r = await api.get('/cms/home');
        if (alive) setData(r.data);
      } catch (err) {
        if (!alive) return;
        if (retriesLeft > 0) {
          timer = setTimeout(() => load(retriesLeft - 1), 2500);
        } else {
          setData({ error: err?.response?.data?.error || err?.message || 'Network error' });
        }
      }
    };
    load();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [attempt]);

  if (!data) return <Spinner label="Preparing Atelier" />;
  if (data.error) {
    return (
      <div className="container-pad py-28 text-center">
        <BrandDiamond className="mx-auto mb-5 h-3 w-3 text-[#0a0a0a]/40" />
        <h2 className="font-display text-3xl text-[#0a0a0a]">Storefront Unavailable</h2>
        <p className="mt-2 text-sm text-[#666661]">
          The server is waking up or temporarily unreachable. Please try again.
        </p>
        {typeof data.error === 'string' && (
          <p className="mt-2 font-mono text-xs text-[#8f8f89]">{data.error}</p>
        )}
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setData(null);
            setAttempt((a) => a + 1);
          }}
        >
          Retry Connection →
        </Button>
      </div>
    );
  }

  const heroes = (data.banners || []).filter((b) => b.placement === 'hero');
  const promo = (data.banners || []).find((b) => b.placement === 'promo');
  const copy = data.content?.home || {};
  const trustItems = data.content?.trustItems?.length
    ? data.content.trustItems
    : ['Authentic sealed bottles', 'Honest decants', 'Free shipping above ₹999', 'Complimentary samples', 'Partial COD available'];

  const giftPool = [
    ...(data.giftSets || []),
    ...(data.featured || []),
    ...(data.bestsellers || []),
  ];
  const gifts = giftPool
    .filter((p, i, arr) => p?.id && arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 3);
  const styleTiles = (data.featuredCollections || []).slice(0, 3);
  const notes = data.scentFamilies || [];

  const rawStories = data.stories || [];
  const hasForHerStory = rawStories.some(
    (s) => s.href === '/collections/for-her' || String(s.title || '').toLowerCase() === 'for her'
  );
  const forHerCollection = (data.featuredCollections || []).find((c) => c.slug === 'for-her');
  const forHerImage = forHerCollection?.image || data.forHer?.[0]?.images?.[0]?.url || '';
  const stories = hasForHerStory
    ? rawStories
    : [
        ...rawStories.slice(0, 1),
        ...(forHerImage
          ? [{ _id: 'story-for-her', title: 'For Her', href: '/collections/for-her', image: forHerImage }]
          : []),
        ...rawStories.slice(1),
      ];

  return (
    <div ref={rootRef} className="lux-home relative overflow-x-clip">
      <Seo
        title="Architectural Perfumes & Decants"
        description="Shop AROMA LANE for authentic sealed perfumes, honest decants, and curated gift sets."
      />

      <HeroSlider slides={heroes} homeData={data} />

      {stories.length > 0 && (
        <section className="border-b border-[#e3e3de] bg-white/55 py-8 backdrop-blur-sm md:py-14" data-lux="section">
          <div className="container-pad">
            <div
              className="flex gap-5 overflow-x-auto pb-2 md:justify-center md:gap-12"
              data-lux="stories"
            >
              {stories.map((s) => (
                <Link
                  key={s._id}
                  to={s.href}
                  className="group min-w-[72px] shrink-0 text-center sm:min-w-[92px]"
                >
                  <div className="relative mx-auto h-[72px] w-[72px] rounded-full border border-[#0a0a0a]/20 p-1 transition-all duration-500 group-hover:border-[#0a0a0a] sm:h-[92px] sm:w-[92px]">
                    <img
                      src={resolveStoryImage(s)}
                      alt={s.title}
                      className="h-full w-full rounded-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#555550] transition group-hover:text-[#0a0a0a]">
                    {s.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="overflow-hidden border-b border-[#D4AF6A]/20 bg-[#12100E] py-4 text-[#F5EFE6]">
        <div className="marquee-track flex w-max items-center gap-14 whitespace-nowrap px-4 text-[10px] font-medium uppercase tracking-[0.28em] text-[#F5EFE6]/85">
          {[...trustItems, ...trustItems, ...trustItems].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-14">
              <span>{item}</span>
              <BrandDiamond className="h-1.5 w-1.5 text-[#D4AF6A]" />
            </span>
          ))}
        </div>
      </section>

      {gifts.length > 0 && (
        <section className="container-pad py-12 md:py-24" data-lux="section">
          <SectionHeading
            index="01"
            eyebrow={copy.gifts?.eyebrow || 'Gifting'}
            title={copy.gifts?.title || 'Gifts that smell like celebration'}
            subtitle={copy.gifts?.subtitle}
            action={
              <Link
                to={copy.gifts?.href || '/collections/gift-sets'}
                className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
              >
                {copy.gifts?.cta || 'View all gifts →'}
              </Link>
            }
          />
          <SwipeRow>
            {gifts.map((p, idx) => (
              <Link
                key={p.id}
                to={`/products/${p.slug}`}
                className="group w-[47%] min-w-[175px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#e3e3de] bg-white/92 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:border-[#D4AF6A] hover:shadow-[0_22px_50px_rgba(212,175,106,0.2)] sm:w-[46%] lg:w-[31.8%]"
              >
                <div className="perfume-sheen h-48 overflow-hidden bg-[#f4f4f2] sm:h-56" data-lux="clip">
                  <img
                    src={resolveProductImages(p)[0]?.url}
                    alt={p.name}
                    data-lux="parallax"
                    data-speed="10"
                    className="h-[116%] w-full object-cover will-change-transform transition-transform duration-700 group-hover:scale-108"
                    loading="lazy"
                  />
                </div>
                <div className="border-t border-[#e3e3de] bg-white/95 p-4">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.22em] text-[#666661]">
                    <span>{p.brand?.name}</span>
                    <span className="font-mono">0{idx + 1}</span>
                  </div>
                  <p className="mt-1.5 font-display text-xl text-[#0a0a0a] sm:text-2xl">{p.name}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-medium tabular-nums text-[#0a0a0a]">
                      {inr(p.fromPrice)}
                    </span>
                    <span className="ink-link text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]">
                      Shop Set →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </SwipeRow>
        </section>
      )}

      <section
        className="relative overflow-hidden bg-[#12100E]/52 py-14 text-[#F5EFE6] backdrop-blur-[1.5px] md:py-24"
        data-lux="section"
      >
        <ScrollAtmosphere className="opacity-70" />
        <div className="container-pad relative z-10">
          <SectionHeading
            index="02"
            theme="dark"
            eyebrow={copy.bestsellers?.eyebrow || 'Bestsellers'}
            title={copy.bestsellers?.title || 'Everyone’s favourite'}
            subtitle={copy.bestsellers?.subtitle}
            action={
              <Link
                to={copy.bestsellers?.href || '/collections/bestsellers'}
                className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-white"
              >
                {copy.bestsellers?.cta || 'View all →'}
              </Link>
            }
          />
          <SwipeRow dark>
            {(data.bestsellers || []).map((p) => (
              <div key={p.id} className="w-[47%] min-w-[175px] shrink-0 snap-start md:w-[23.5%]">
                <ProductCard product={p} dark />
              </div>
            ))}
          </SwipeRow>
        </div>
      </section>

      {styleTiles.length > 0 && (
        <section className="border-b border-[#e3e3de] bg-[#f7f7f5]/50 py-14 backdrop-blur-[2px] md:py-24" data-lux="section">
          <div className="container-pad">
            <SectionHeading
              index="03"
              align="center"
              eyebrow={copy.edit?.eyebrow || 'The Edit'}
              title={copy.edit?.title || 'Shop by mood'}
              subtitle={copy.edit?.subtitle}
            />
            <SwipeRow>
              {styleTiles.map((c, i) => (
              <Link
                key={c._id}
                to={`/collections/${c.slug}`}
                className="perfume-sheen group relative min-h-[260px] w-[76%] min-w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#D4AF6A]/25 bg-[#12100E] shadow-lg transition-all duration-500 hover:-translate-y-2 hover:border-[#D4AF6A]/70 sm:min-h-[340px] sm:w-[46%] md:min-h-[400px] md:w-[31.8%]"
                data-lux="clip"
              >
                  {c.image && (
                    <img
                      src={resolveCollectionImage(c)}
                      alt={c.name}
                      data-lux="parallax"
                      data-speed="14"
                      className="absolute inset-0 h-[124%] w-full object-cover opacity-85 will-change-transform transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                    <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/60">
                      Collection 0{i + 1}
                    </p>
                    <p className="mt-2 font-display text-3xl md:text-4xl">{c.name}</p>
                    {c.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/70">
                        {c.description}
                      </p>
                    )}
                    <span className="ink-link mt-5 text-[10px] font-medium uppercase tracking-[0.22em] text-white">
                      Explore Collection →
                    </span>
                  </div>
                </Link>
              ))}
            </SwipeRow>
          </div>
        </section>
      )}

      <DiscoveryFlightSection
        giftHref={promo?.href || '/collections/gift-sets'}
        pool={[
          ...(data.bestsellers || []),
          ...(data.featured || []),
          ...(data.newArrivals || []),
          ...(data.forHim || []),
          ...(data.forHer || []),
        ]}
      />

      <ScentLayeringSection
        pool={[
          ...(data.bestsellers || []),
          ...(data.featured || []),
          ...(data.forHim || []),
          ...(data.forHer || []),
        ]}
      />

      {notes.length > 0 && (
        <section className="container-pad py-14 md:py-24" data-lux="section">
          <SectionHeading
            index="04"
            align="center"
            eyebrow={copy.notes?.eyebrow || 'Notes'}
            title={copy.notes?.title || 'Shop by scent family'}
            subtitle={copy.notes?.subtitle}
          />
          <SwipeRow>
            {notes.map((c, idx) => (
              <Link
                key={c._id}
                to={`/collections/${c.slug}`}
                className="perfume-sheen group relative aspect-[5/4] w-[47%] min-w-[180px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#D4AF6A]/25 bg-[#12100E] shadow-md transition-all duration-500 hover:-translate-y-1.5 hover:border-[#D4AF6A]/75 md:w-[31.8%]"
                data-lux="clip"
              >
                {c.image && (
                  <img
                    src={resolveCollectionImage(c)}
                    alt={c.name}
                    data-lux="parallax"
                    data-speed="10"
                    className="absolute inset-0 h-[120%] w-full object-cover will-change-transform transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-black/40 transition duration-500 group-hover:bg-black/25" />
                <div className="absolute left-5 top-5 font-mono text-[10px] tracking-[0.22em] text-white/60">
                  0{idx + 1}
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                  <p className="font-display text-2xl md:text-3xl">{c.name}</p>
                  <span className="translate-x-2 text-xs opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </SwipeRow>
        </section>
      )}

      <section className="border-y border-[#e3e3de] bg-[#f7f7f5]/50 backdrop-blur-[2px]" data-lux="section">
        <div className="container-pad grid items-center gap-8 py-14 md:grid-cols-2 md:gap-12 md:py-24">
          <div>
            <p className="eyebrow-label text-[#555550]">
              <BrandDiamond className="h-1.5 w-1.5" />
              <span>{copy.guidance?.eyebrow || 'Guidance'}</span>
            </p>
            <div className="my-5 h-px w-14 origin-left bg-[#0a0a0a]" data-lux="rule" />
            <h2
              className="font-display text-4xl font-normal leading-tight text-[#0a0a0a] md:text-5xl"
              data-lux="heading"
            >
              {copy.guidance?.title || 'Not sure where to start?'}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#666661] md:text-[15px]">
              {copy.guidance?.subtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {(copy.guidance?.links || [
                { label: 'For her', href: '/collections/for-her' },
                { label: 'For him', href: '/collections/for-him' },
                { label: 'Try decants', href: '/collections/decants-minis' },
              ]).map((link, i) => (
                <Link key={link.href} to={link.href}>
                  <Button variant={i === 0 ? 'primary' : 'outline'}>{link.label}</Button>
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4" data-lux="stagger">
            {(data.featuredCollections || []).slice(0, 4).map((c) => (
              <Link
                key={c._id}
                to={`/collections/${c.slug}`}
                className="group overflow-hidden border border-[#e3e3de] bg-white transition-colors hover:border-[#0a0a0a]"
              >
                <div className="aspect-square overflow-hidden bg-[#f4f4f2]" data-lux="clip">
                  {c.image && (
                    <img
                      src={resolveCollectionImage(c)}
                      alt={c.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                </div>
                <p className="border-t border-[#ecece7] px-3 py-3 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#0a0a0a]">
                  {c.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-pad py-14 md:py-24" data-lux="section">
        <SectionHeading
          index="05"
          eyebrow={copy.arrivals?.eyebrow || 'Just In'}
          title={copy.arrivals?.title || 'New arrivals'}
          subtitle={copy.arrivals?.subtitle}
          action={
            <Link
              to={copy.arrivals?.href || '/collections/new-arrivals'}
              className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
            >
              {copy.arrivals?.cta || 'View all →'}
            </Link>
          }
        />
        <SwipeRow>
          {(data.newArrivals || []).map((p) => (
            <div key={p.id} className="w-[47%] min-w-[175px] shrink-0 snap-start md:w-[23.5%]">
              <ProductCard product={p} />
            </div>
          ))}
        </SwipeRow>
      </section>

      <section className="border-t border-[#e3e3de] bg-[#f7f7f5]/50 py-14 backdrop-blur-[2px] md:py-24" data-lux="section">
        <div className="container-pad space-y-14 md:space-y-20">
          {(data.forHer || []).length > 0 && (
            <div>
              <SectionHeading
                index="06"
                eyebrow={copy.forHer?.eyebrow || 'For Her'}
                title={copy.forHer?.title || 'Perfumes for her'}
                action={
                  <Link
                    to={copy.forHer?.href || '/collections/for-her'}
                    className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
                  >
                    {copy.forHer?.cta || 'Shop for her →'}
                  </Link>
                }
              />
              <SwipeRow>
                {data.forHer.map((p) => (
                  <div key={p.id} className="w-[47%] min-w-[175px] shrink-0 snap-start md:w-[23.5%]">
                    <ProductCard product={p} />
                  </div>
                ))}
              </SwipeRow>
            </div>
          )}

          {(data.forHim || []).length > 0 && (
            <div>
              <SectionHeading
                index="07"
                eyebrow={copy.forHim?.eyebrow || 'For Him'}
                title={copy.forHim?.title || 'Perfumes for him'}
                action={
                  <Link
                    to={copy.forHim?.href || '/collections/for-him'}
                    className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
                  >
                    {copy.forHim?.cta || 'Shop for him →'}
                  </Link>
                }
              />
              <SwipeRow>
                {data.forHim.map((p) => (
                  <div key={p.id} className="w-[47%] min-w-[175px] shrink-0 snap-start md:w-[23.5%]">
                    <ProductCard product={p} />
                  </div>
                ))}
              </SwipeRow>
            </div>
          )}
        </div>
      </section>

      {(data.brands || []).length > 0 && (
        <section className="container-pad py-14 md:py-24" data-lux="section">
          <SectionHeading
            index="08"
            align="center"
            eyebrow={copy.brands?.eyebrow || 'Houses'}
            title={copy.brands?.title || 'Shop by brand'}
            subtitle={copy.brands?.subtitle}
            action={
              <Link
                to={copy.brands?.href || '/brands'}
                className="ink-link text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
              >
                {copy.brands?.cta || 'All brands →'}
              </Link>
            }
          />
          <SwipeRow>
            {data.brands.map((b) => (
              <Link
                key={b._id}
                to={`/brands/${b.slug}`}
                className="group w-[47%] min-w-[165px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#e3e3de] bg-white/92 backdrop-blur-md transition-all duration-500 hover:-translate-y-1.5 hover:border-[#D4AF6A] hover:shadow-[0_18px_40px_rgba(212,175,106,0.18)] md:w-[19%]"
              >
                <div className="perfume-sheen aspect-[4/3] overflow-hidden bg-[#f4f4f2]" data-lux="clip">
                  {b.logo && (
                    <img
                      src={resolveBrandImage(b, 'logo')}
                      alt={b.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="border-t border-[#ecece7] px-3 py-4 text-center">
                  <p className="font-display text-xl text-[#0a0a0a]">{b.name}</p>
                </div>
              </Link>
            ))}
          </SwipeRow>
        </section>
      )}

      {(data.testimonials || []).length > 0 && (
        <section className="border-t border-[#D4AF6A]/20 bg-[#12100E]/68 py-16 text-[#F5EFE6] backdrop-blur-sm md:py-24" data-lux="section">
          <div className="container-pad">
            <SectionHeading
              index="09"
              theme="dark"
              eyebrow={copy.quotes?.eyebrow || 'Worn & Loved'}
              title={copy.quotes?.title || 'Notes from customers'}
              subtitle={copy.quotes?.subtitle}
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollQuotes(-1)}
                    aria-label="Previous testimonials"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-[#191512]/80 text-sm text-[#F5EFE6] transition hover:bg-[#D4AF6A] hover:text-[#12100E]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollQuotes(1)}
                    aria-label="Next testimonials"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-[#191512]/80 text-sm text-[#F5EFE6] transition hover:bg-[#D4AF6A] hover:text-[#12100E]"
                  >
                    →
                  </button>
                </div>
              }
            />
            <div
              ref={quotesRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 no-scrollbar md:gap-5"
              data-lux="quotes"
            >
              {data.testimonials.map((t, i) => (
                <blockquote
                  key={i}
                  className="flex min-w-[84%] snap-start flex-col justify-between rounded-2xl border border-[#D4AF6A]/30 bg-[#191512]/85 p-7 backdrop-blur-md shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#D4AF6A]/75 sm:min-w-[48%] lg:min-w-[32%]"
                >
                  <div>
                    <p className="text-xs tracking-[0.3em] text-[#D4AF6A]">
                      {'★'.repeat(t.rating || 5)}
                    </p>
                    <p className="mt-4 font-display text-xl font-normal italic leading-snug text-[#F5EFE6] sm:text-2xl">
                      “{t.quote}”
                    </p>
                  </div>
                  <footer className="mt-6 flex items-center gap-3 border-t border-[#D4AF6A]/20 pt-4 text-[10px] uppercase tracking-[0.26em] text-[#D4AF6A]/85">
                    <BrandDiamond className="h-1.5 w-1.5 text-[#D4AF6A]" />
                    <span>{t.name}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
