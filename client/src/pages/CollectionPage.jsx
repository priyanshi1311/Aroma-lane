import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { resolveCollectionImage } from '../lib/media';
import { useTheme } from '../lib/theme';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import HeroShowcaseMedia from '../components/HeroShowcaseMedia';
import { Button, EmptyState, Select, Spinner } from '../components/ui';

const QUICK_COLLECTIONS = [
  { slug: 'bestsellers', label: 'Bestsellers' },
  { slug: 'for-him', label: 'For Him' },
  { slug: 'for-her', label: 'For Her' },
  { slug: 'unisex', label: 'Unisex' },
  { slug: 'new-arrivals', label: 'New Arrivals' },
  { slug: 'gift-sets', label: 'Gift Sets' },
  { slug: 'decants-minis', label: 'Decants' },
];

const COLLECTION_COPY = {
  'for-him': { tag: 'Masculine · Bold · Dark', theme: 'dark' },
  'for-her': { tag: 'Floral · Soft · Luminous', theme: 'dark' },
  unisex: { tag: 'Shared · Balanced · Modern', theme: 'dark' },
  'gift-sets': { tag: 'Curated · Discovery · Boxed', theme: 'dark' },
  'new-arrivals': { tag: 'Latest Pours · Fresh Stock', theme: 'dark' },
  bestsellers: { tag: 'Most Loved · Signature Edit', theme: 'dark' },
  'decants-minis': { tag: '5ml & 10ml · Authentic Pours', theme: 'dark' },
};

const FILTERS = [
  { key: 'gender', label: 'Gender', options: ['Men', 'Women', 'Unisex'] },
  { key: 'family', label: 'Scent Family', options: ['Woody', 'Floral', 'Aquatic', 'Gourmand', 'Oriental'] },
  { key: 'concentration', label: 'Concentration', options: ['EDP', 'EDT', 'Extrait', 'Parfum'] },
  { key: 'inStock', label: 'Availability', options: [{ value: 'true', label: 'In stock only' }] },
];

const PRICE_PRESETS = [
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500–₹2k', min: '500', max: '2000' },
  { label: '₹2k–₹5k', min: '2000', max: '5000' },
  { label: '₹5k+', min: '5000', max: '' },
];

function FilterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
    </svg>
  );
}

function FilterSection({ title, activeValue, onReset, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#ece9e2] py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0a0a0a]">
          <span>{title}</span>
          {activeValue && <span className="h-1.5 w-1.5 rounded-full bg-[#c8a97e]" />}
        </span>
        <span className="flex items-center gap-3">
          {activeValue && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onReset();
                }
              }}
              className="text-[11px] font-medium text-[#666661] underline underline-offset-2 hover:text-[#0a0a0a]"
            >
              Clear
            </span>
          )}
          <span className="text-sm font-light leading-none text-[#0a0a0a]/60">
            {open ? '−' : '+'}
          </span>
        </span>
      </button>
      {open && <div className="fade-up mt-3.5">{children}</div>}
    </div>
  );
}

export default function CollectionPage() {
  const { slug } = useParams();
  const { theme } = useTheme();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [brands, setBrands] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterPanelRef = useRef(null);
  const [cols, setCols] = useState(4);
  const [loading, setLoading] = useState(true);
  const [minDraft, setMinDraft] = useState(params.get('minPrice') || '');
  const [maxDraft, setMaxDraft] = useState(params.get('maxPrice') || '');

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const onPointerDown = (e) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(e.target)) {
        setFiltersOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen]);

  useEffect(() => {
    setMinDraft(params.get('minPrice') || '');
    setMaxDraft(params.get('maxPrice') || '');
  }, [params]);

  const query = useMemo(() => Object.fromEntries(params.entries()), [params]);

  useEffect(() => {
    let alive = true;
    api
      .get('/brands')
      .then((r) => {
        if (alive) setBrands(r.data.brands || []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(`/collections/${slug}`, { params: query })
      .then((r) => {
        if (alive) setData(r.data);
      })
      .catch(() => {
        if (alive) setData(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, query]);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next);
  }

  function setPriceRange(min, max) {
    const next = new URLSearchParams(params);
    if (min) next.set('minPrice', min);
    else next.delete('minPrice');
    if (max) next.set('maxPrice', max);
    else next.delete('maxPrice');
    next.delete('page');
    setParams(next);
  }

  function clearAll() {
    setParams({});
  }

  const chips = [...params.entries()].filter(([k]) => !['page', 'sort', 'limit'].includes(k));

  if (loading) return <Spinner label="Curating Collection" />;
  if (!data) {
    return (
      <div className="container-pad py-20">
        <EmptyState title="Collection not found">
          <Link to="/collections/bestsellers" className="ink-link text-xs uppercase tracking-[0.2em] text-[#0a0a0a]">
            Explore Bestsellers →
          </Link>
        </EmptyState>
      </div>
    );
  }

  const heroImage = resolveCollectionImage(data.collection);
  const currentMin = params.get('minPrice') || '';
  const currentMax = params.get('maxPrice') || '';
  const meta = COLLECTION_COPY[slug] || { tag: 'Curated Collection', theme: 'dark' };
  const isLightHero = theme !== 'dark';

  return (
    <div className="bg-transparent pb-24">
      <Seo title={data.collection.name} description={data.collection.description} />

      {/* Full-Viewport Category Hero */}
      <section
        className={`relative flex flex-col justify-between overflow-hidden border-b transition-colors duration-200 lg:min-h-[calc(100svh-4rem)] ${
          isLightHero
            ? 'border-[#E4DACB] bg-[#FAF7F2]/60 text-[#171310]'
            : 'border-[#E0BC80]/20 bg-[#0E0C0A]/55 text-[#FFF9F0]'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isLightHero
              ? 'bg-gradient-to-r from-[#FAF7F2]/92 via-[#FAF7F2]/68 to-transparent'
              : 'bg-gradient-to-r from-[#0E0C0A]/88 via-[#0E0C0A]/58 to-transparent'
          }`}
        />
        <div className="container-pad relative z-10 flex flex-1 items-center py-6 sm:py-10 lg:py-14">
          <div className="grid w-full items-center gap-6 sm:gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div className="fade-up">
            <p className={`eyebrow-label ${isLightHero ? 'text-[#3D3731]' : 'text-white/80'}`}>
              <Link to="/" className={isLightHero ? 'hover:text-[#0a0a0a]' : 'hover:text-white'}>Home</Link>
              <span>/</span>
              <span>{data.collection.name}</span>
            </p>
            <p className={`mt-4 text-[10px] font-medium uppercase tracking-[0.26em] ${isLightHero ? 'text-[#7A541F]' : 'text-[#E5C380]'}`}>
              {meta.tag}
            </p>
            <h1 className={`mt-2 font-display text-5xl font-normal leading-[1.02] md:text-7xl ${isLightHero ? 'text-[#171310]' : 'text-[#FFF9F0]'}`}>
              {data.collection.name}
            </h1>
            {data.collection.description && (
              <p className={`mt-4 max-w-xl text-sm leading-relaxed md:text-base ${isLightHero ? 'text-[#3D3731]' : 'text-white/85'}`}>
                {data.collection.description}
              </p>
            )}
            <div className={`mt-6 flex items-center gap-6 text-[10px] uppercase tracking-[0.24em] ${isLightHero ? 'text-[#3D3731]' : 'text-white/80'}`}>
              <span className="flex items-center gap-2">
                <BrandDiamond className="h-1.5 w-1.5" />
                {data.total} {data.total === 1 ? 'Composition' : 'Compositions'}
              </span>
              <span>Authentic & Sealed</span>
            </div>
          </div>

          {heroImage && (
            <HeroShowcaseMedia
              image={heroImage}
              alt={data.collection.name}
              badge={meta.tag}
              edition={data.collection.name}
              isDark={!isLightHero}
              animKey={slug}
            />
          )}
          </div>
        </div>

        {/* Quick Collection Switcher Strip */}
        <div
          className={`border-t border-b ${
            isLightHero
              ? 'border-[#e3e3de] bg-white'
              : 'border-white/10 bg-[#111110]'
          }`}
        >
          <div className="container-pad flex items-center gap-2.5 overflow-x-auto py-3.5 no-scrollbar">
            <span
              className={`shrink-0 pr-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                isLightHero ? 'text-[#767670]' : 'text-white/45'
              }`}
            >
              Browse
            </span>
            {QUICK_COLLECTIONS.map((item) => {
              const active = slug === item.slug;
              return (
                <Link
                  key={item.slug}
                  to={`/collections/${item.slug}`}
                  className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-all duration-200 ${
                    active
                      ? isLightHero
                        ? 'border-[#181512] bg-[#181512] !text-[#FAF6EF] shadow-sm'
                        : 'border-[#CDA86E] bg-[#CDA86E] !text-[#0B0A09] shadow-sm'
                      : isLightHero
                        ? 'border-[#dcdcd6] bg-white !text-[#4b4b46] hover:-translate-y-0.5 hover:border-[#181512] hover:!text-[#181512]'
                        : 'border-[#CDA86E]/25 bg-[#161310]/80 !text-[#F2EDE4]/80 hover:-translate-y-0.5 hover:border-[#CDA86E] hover:!text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-pad pt-8">
        {/* Filter & Sort Bar + Anchored Left Filter Panel */}
        <div ref={filterPanelRef} className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7e4dc] bg-[#faf9f6] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#c8a97e] hover:text-[#0a0a0a]"
              >
                <FilterIcon />
                <span>Filters</span>
                {chips.length > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c8a97e] px-1 text-[10px] font-bold text-[#0a0a0a]">
                    {chips.length}
                  </span>
                )}
              </button>

              <span className="text-xs text-[#666661]">
                Showing <strong className="text-[#0a0a0a]">{data.products.length}</strong> of{' '}
                <strong className="text-[#0a0a0a]">{data.total}</strong>
              </span>
            </div>

            <div className="flex w-full min-w-0 items-center justify-between gap-3 sm:w-auto sm:justify-end">
              <div className="hidden items-center gap-1 rounded-full border border-[#dcd8cf] bg-white p-1 lg:flex">
                {[
                  { n: 3, label: '3 columns' },
                  { n: 4, label: '4 columns' },
                ].map(({ n, label }) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={label}
                    onClick={() => setCols(n)}
                    className={`flex h-7 w-8 items-center justify-center gap-0.5 rounded-full transition ${
                      cols === n ? 'bg-[#0a0a0a] text-white' : 'text-[#666661] hover:text-[#0a0a0a]'
                    }`}
                  >
                    {Array.from({ length: n }).map((_, i) => (
                      <span key={i} className="block h-3 w-[3px] bg-current" />
                    ))}
                  </button>
                ))}
              </div>

              <Select
                aria-label="Sort products"
                className="min-w-0 max-w-full rounded-full py-2 text-xs font-medium tracking-wide sm:!w-auto sm:min-w-[185px]"
                value={params.get('sort') || 'featured'}
                onChange={(e) => setFilter('sort', e.target.value)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="bestselling">Sort: Best Selling</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating">Sort: Top Rated</option>
              </Select>
            </div>
          </div>

          {/* Left-Anchored Filter Panel (Opens from the left side of the Filters button) */}
          {filtersOpen && (
            <aside
              aria-label="Product filters"
              className={`drawer-enter-left absolute left-0 top-full z-40 mt-2.5 flex max-h-[72vh] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border shadow-2xl ${
                isLightHero
                  ? 'border-[#e7e4dc] bg-white text-[#0a0a0a]'
                  : 'border-[#CDA86E]/30 bg-[#161310] text-[#F2EDE4]'
              }`}
            >
              {/* Panel Header */}
              <div
                className={`flex items-center justify-between border-b px-5 py-3.5 ${
                  isLightHero ? 'border-[#ece9e2]' : 'border-[#CDA86E]/20'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FilterIcon />
                  <span className="text-sm font-semibold tracking-wide">Filters</span>
                  {chips.length > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c8a97e] px-1.5 text-[10px] font-bold text-[#0a0a0a]">
                      {chips.length}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {chips.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        clearAll();
                        setMinDraft('');
                        setMaxDraft('');
                      }}
                      className={`text-xs font-medium underline underline-offset-4 ${
                        isLightHero
                          ? 'text-[#666661] hover:text-[#0a0a0a]'
                          : 'text-[#C8BFB2] hover:text-white'
                      }`}
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    aria-label="Close filters"
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs transition ${
                      isLightHero
                        ? 'border-[#e3e3de] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
                        : 'border-[#CDA86E]/35 text-[#F2EDE4] hover:bg-[#CDA86E] hover:text-[#0B0A09]'
                    }`}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Scrollable Filter Body */}
              <div className="flex-1 overflow-y-auto px-5 py-2">
                <FilterSection
                  title="House"
                  activeValue={params.get('brand')}
                  onReset={() => setFilter('brand', '')}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {brands.map((b) => {
                      const active = params.get('brand') === b.slug;
                      return (
                        <button
                          key={b._id}
                          type="button"
                          onClick={() => setFilter('brand', active ? '' : b.slug)}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                            active
                              ? isLightHero
                                ? 'border-[#171310] bg-[#171310] text-[#FFF9F0]'
                                : 'border-[#E0BC80] bg-[#E0BC80] text-[#171310]'
                              : isLightHero
                                ? 'border-[#dcd8cf] bg-[#faf9f6] text-[#211B16] hover:border-[#171310] hover:bg-[#171310] hover:text-[#FFF9F0]'
                                : 'border-[#E0BC80]/30 bg-[#1E1A16] text-[#F5EFE6] hover:border-[#E0BC80] hover:bg-[#E0BC80] hover:text-[#171310]'
                          }`}
                        >
                          {b.name}
                        </button>
                      );
                    })}
                  </div>
                </FilterSection>

                {FILTERS.map((f) => (
                  <FilterSection
                    key={f.key}
                    title={f.label}
                    activeValue={params.get(f.key)}
                    onReset={() => setFilter(f.key, '')}
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {f.options.map((o) => {
                        const rawValue = typeof o === 'string' ? o : o.value;
                        const value = f.key === 'gender' ? rawValue.toLowerCase() : rawValue;
                        const label = typeof o === 'string' ? o : o.label;
                        const active = params.get(f.key) === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setFilter(f.key, active ? '' : value)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                              active
                                ? isLightHero
                                  ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                                  : 'border-[#CDA86E] bg-[#CDA86E] text-[#0B0A09]'
                                : isLightHero
                                  ? 'border-[#e3dfd7] bg-[#faf9f6] text-[#444440] hover:border-[#0a0a0a] hover:text-[#0a0a0a]'
                                  : 'border-[#CDA86E]/25 bg-[#1E1A16] text-[#E6DFD3] hover:border-[#CDA86E] hover:text-white'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </FilterSection>
                ))}

                <FilterSection
                  title="Price (₹)"
                  activeValue={currentMin || currentMax}
                  onReset={() => setPriceRange('', '')}
                >
                  <div className="mb-3 grid grid-cols-2 gap-1.5">
                    {PRICE_PRESETS.map((preset) => {
                      const active = currentMin === preset.min && currentMax === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            active ? setPriceRange('', '') : setPriceRange(preset.min, preset.max)
                          }
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                            active
                              ? isLightHero
                                ? 'border-[#171310] bg-[#171310] text-[#FFF9F0]'
                                : 'border-[#E0BC80] bg-[#E0BC80] text-[#171310]'
                              : isLightHero
                                ? 'border-[#dcd8cf] bg-[#faf9f6] text-[#211B16] hover:border-[#171310] hover:bg-[#171310] hover:text-[#FFF9F0]'
                                : 'border-[#E0BC80]/30 bg-[#1E1A16] text-[#F5EFE6] hover:border-[#E0BC80] hover:bg-[#E0BC80] hover:text-[#171310]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setPriceRange(minDraft.trim(), maxDraft.trim());
                    }}
                    className="space-y-3"
                  >
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        placeholder="Min ₹"
                        aria-label="Minimum price"
                        className={`w-full rounded-lg border px-3 py-2 text-xs tabular-nums outline-none ${
                          isLightHero
                            ? 'border-[#d6d6d0] bg-[#faf9f6] text-[#0a0a0a] focus:border-[#0a0a0a]'
                            : 'border-[#CDA86E]/30 bg-[#1E1A16] text-[#F2EDE4] focus:border-[#CDA86E]'
                        }`}
                        value={minDraft}
                        onChange={(e) => setMinDraft(e.target.value)}
                      />
                      <span className="text-xs text-[#8f8f89]">—</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="Max ₹"
                        aria-label="Maximum price"
                        className={`w-full rounded-lg border px-3 py-2 text-xs tabular-nums outline-none ${
                          isLightHero
                            ? 'border-[#d6d6d0] bg-[#faf9f6] text-[#0a0a0a] focus:border-[#0a0a0a]'
                            : 'border-[#CDA86E]/30 bg-[#1E1A16] text-[#F2EDE4] focus:border-[#CDA86E]'
                        }`}
                        value={maxDraft}
                        onChange={(e) => setMaxDraft(e.target.value)}
                      />
                    </div>
                    <Button type="submit" variant="outline" className="w-full rounded-full py-2.5 text-xs">
                      Apply Price
                    </Button>
                  </form>
                </FilterSection>
              </div>

              {/* Panel Footer */}
              <div
                className={`border-t px-5 py-3.5 ${
                  isLightHero ? 'border-[#ece9e2] bg-[#faf9f6]' : 'border-[#CDA86E]/20 bg-[#12100E]'
                }`}
              >
                <Button
                  type="button"
                  className="w-full rounded-full py-3 text-xs"
                  onClick={() => {
                    setPriceRange(minDraft.trim(), maxDraft.trim());
                    setFiltersOpen(false);
                  }}
                >
                  Show {data.total} Results
                </Button>
              </div>
            </aside>
          )}
        </div>

        {/* Active Filter Pills Bar */}
        {chips.length > 0 && (
          <div className="fade-up mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#8f8f89]">Active:</span>
            {chips.map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k, '')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#c8a97e] hover:text-[#0a0a0a]"
              >
                <span className="capitalize">{k}: {v}</span>
                <span className="opacity-70">✕</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="ml-2 text-xs font-medium text-[#666661] underline underline-offset-4 hover:text-[#0a0a0a]"
            >
              Reset All
            </button>
          </div>
        )}

        {/* Full-Width Product Grid */}
        <div className="mt-7">
          {data.products.length === 0 ? (
            <EmptyState title="No compositions match these filters">
              <Button variant="outline" className="mt-2 rounded-full" onClick={clearAll}>
                Clear All Filters
              </Button>
            </EmptyState>
          ) : (
            <div
              className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${
                cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              }`}
            >
              {data.products.map((p) => (
                <ProductCard key={p.id} product={p} compact />
              ))}
            </div>
          )}

          {data.pages > 1 && (
            <div className="mt-14 flex items-center justify-center gap-2">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => {
                const current = Number(params.get('page') || 1) === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFilter('page', String(p))}
                    className={`h-10 w-10 rounded-full border text-xs tabular-nums transition ${
                      current
                        ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                        : 'border-[#d6d6d0] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
