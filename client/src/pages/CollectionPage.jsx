import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { resolveCollectionImage } from '../lib/media';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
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
  'for-her': { tag: 'Floral · Soft · Luminous', theme: 'light' },
  unisex: { tag: 'Shared · Balanced · Modern', theme: 'dark' },
  'gift-sets': { tag: 'Curated · Discovery · Boxed', theme: 'light' },
  'new-arrivals': { tag: 'Latest Pours · Fresh Stock', theme: 'dark' },
  bestsellers: { tag: 'Most Loved · Signature Edit', theme: 'dark' },
  'decants-minis': { tag: '5ml & 10ml · Authentic Pours', theme: 'light' },
};

const FILTERS = [
  { key: 'gender', label: 'Gender', options: ['men', 'women', 'unisex'], layout: 'wrap' },
  { key: 'family', label: 'Scent Family', options: ['Woody', 'Floral', 'Aquatic', 'Gourmand', 'Oriental'], layout: 'wrap' },
  { key: 'concentration', label: 'Concentration', options: ['EDP', 'EDT', 'Extrait', 'Parfum'], layout: 'wrap' },
  { key: 'inStock', label: 'Availability', options: [{ value: 'true', label: 'In stock only' }], layout: 'wrap' },
];

const PRICE_PRESETS = [
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500–₹2k', min: '500', max: '2000' },
  { label: '₹2k–₹5k', min: '2000', max: '5000' },
  { label: '₹5k+', min: '5000', max: '' },
];

function FilterSection({ title, activeValue, onReset, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#e5e5e0] py-5 last:border-b-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0a0a0a]">
          <span>{title}</span>
          {activeValue && <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0a]" />}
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
              className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#666661] underline underline-offset-2 hover:text-[#0a0a0a]"
            >
              Clear
            </span>
          )}
          <span className="text-sm font-light leading-none text-[#0a0a0a]/60">
            {open ? '−' : '+'}
          </span>
        </span>
      </button>
      {open && <div className="fade-up mt-4">{children}</div>}
    </div>
  );
}

export default function CollectionPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [brands, setBrands] = useState([]);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [cols, setCols] = useState(3);
  const [loading, setLoading] = useState(true);
  const [minDraft, setMinDraft] = useState(params.get('minPrice') || '');
  const [maxDraft, setMaxDraft] = useState(params.get('maxPrice') || '');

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
  const isLightHero = meta.theme === 'light';

  return (
    <div className="bg-white pb-24">
      <Seo title={data.collection.name} description={data.collection.description} />

      {/* Redesigned Category Hero (Dark for Him/Oud/Bestsellers, Soft Light for Her/Floral/Gifts) */}
      <section
        className={`relative overflow-hidden border-b transition-colors duration-500 ${
          isLightHero
            ? 'border-[#e3e3de] bg-[#f7f7f5] text-[#0a0a0a]'
            : 'border-white/10 bg-[#0a0a0a] text-white'
        }`}
      >
        <div className="container-pad grid min-h-[38vh] items-center gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div className="fade-up">
            <p className={`eyebrow-label ${isLightHero ? 'text-[#555550]' : 'text-white/55'}`}>
              <Link to="/" className={isLightHero ? 'hover:text-[#0a0a0a]' : 'hover:text-white'}>Home</Link>
              <span>/</span>
              <span>{data.collection.name}</span>
            </p>
            <p className={`mt-4 text-[10px] font-medium uppercase tracking-[0.26em] ${isLightHero ? 'text-[#0a0a0a]/60' : 'text-white/60'}`}>
              {meta.tag}
            </p>
            <h1 className="mt-2 font-display text-5xl font-normal leading-[1.02] md:text-7xl">
              {data.collection.name}
            </h1>
            {data.collection.description && (
              <p className={`mt-5 max-w-xl text-sm leading-relaxed md:text-base ${isLightHero ? 'text-[#555550]' : 'text-white/65'}`}>
                {data.collection.description}
              </p>
            )}
            <div className={`mt-7 flex items-center gap-6 text-[10px] uppercase tracking-[0.24em] ${isLightHero ? 'text-[#555550]' : 'text-white/55'}`}>
              <span className="flex items-center gap-2">
                <BrandDiamond className="h-1.5 w-1.5" />
                {data.total} {data.total === 1 ? 'Composition' : 'Compositions'}
              </span>
              <span>Authentic & Sealed</span>
            </div>
          </div>

          {heroImage && (
            <div
              className={`overflow-hidden border p-2.5 ${
                isLightHero ? 'border-[#0a0a0a]/12 bg-white' : 'border-white/15 bg-white/5'
              }`}
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={heroImage}
                  alt={data.collection.name}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Collection Switcher Strip */}
        <div
          className={`border-t ${
            isLightHero ? 'border-[#e3e3de] bg-white' : 'border-white/10 bg-[#111110]'
          }`}
        >
          <div className="container-pad flex items-center gap-2 overflow-x-auto py-3">
            {QUICK_COLLECTIONS.map((item) => {
              const active = slug === item.slug;
              return (
                <Link
                  key={item.slug}
                  to={`/collections/${item.slug}`}
                  className={`shrink-0 rounded-full border px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                    active
                      ? isLightHero
                        ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                        : 'border-white bg-white text-[#0a0a0a]'
                      : isLightHero
                        ? 'border-[#d8d8d2] text-[#555550] hover:border-[#0a0a0a] hover:text-[#0a0a0a]'
                        : 'border-white/15 text-white/65 hover:border-white hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-pad pt-10">
        {/* Redesigned Architectural Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border border-[#e3e3de] bg-[#fafaf8] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-white md:hidden"
              onClick={() => setMobileFilters(true)}
            >
              <span>Filters</span>
              {chips.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] text-[#0a0a0a]">
                  {chips.length}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.18em] text-[#666661]">
              <span className="inline-flex h-2 w-2 rotate-45 bg-[#0a0a0a]" />
              <span>
                Showing <strong className="text-[#0a0a0a]">{data.products.length}</strong> of{' '}
                <strong className="text-[#0a0a0a]">{data.total}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Desktop Grid Density Toggle */}
            <div className="hidden items-center gap-1 border border-[#d6d6d0] bg-white p-1 lg:flex">
              {[
                { n: 3, label: '3 columns' },
                { n: 4, label: '4 columns' },
              ].map(({ n, label }) => (
                <button
                  key={n}
                  type="button"
                  aria-label={label}
                  onClick={() => setCols(n)}
                  className={`flex h-7 w-8 items-center justify-center gap-0.5 transition ${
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
              className="w-auto min-w-[190px] py-2 text-[11px] uppercase tracking-[0.12em]"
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

        {/* Active Filter Pills Bar */}
        {chips.length > 0 && (
          <div className="fade-up mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[9px] font-medium uppercase tracking-[0.22em] text-[#8f8f89]">
              Active:
            </span>
            {chips.map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k, '')}
                className="inline-flex items-center gap-2 rounded-full border border-[#0a0a0a] bg-[#0a0a0a] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-[#0a0a0a]"
              >
                <span>{k}: {v}</span>
                <span className="opacity-70">✕</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="ink-link ml-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#666661] hover:text-[#0a0a0a]"
            >
              Reset All
            </button>
          </div>
        )}

        {/* Sidebar Panel + Product Grid */}
        <div className="mt-8 grid items-start gap-8 md:grid-cols-[276px_1fr] lg:gap-10">
          {/* Redesigned Minimal Editorial Filter Sidebar */}
          <aside
            className={`${
              mobileFilters
                ? 'drawer-enter-left fixed inset-0 z-50 overflow-y-auto bg-white p-6 md:static md:p-0'
                : 'hidden md:block md:sticky md:top-24'
            } md:border-r md:border-[#e3e3de] md:pr-8`}
          >
            {/* Minimal Header */}
            <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-4">
              <div className="flex items-center gap-2.5">
                <BrandDiamond className="h-2 w-2 text-[#0a0a0a]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#0a0a0a]">
                  Filter
                </span>
                {chips.length > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0a0a0a] px-1 text-[9px] font-medium text-white">
                    {chips.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {chips.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#666661] underline underline-offset-4 transition hover:text-[#0a0a0a]"
                  >
                    Clear all
                  </button>
                )}
                {mobileFilters && (
                  <button
                    type="button"
                    onClick={() => setMobileFilters(false)}
                    className="text-xs text-[#0a0a0a]"
                    aria-label="Close filters"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className="pb-6">
              {/* House */}
              <FilterSection
                title="House"
                activeValue={params.get('brand')}
                onReset={() => setFilter('brand', '')}
              >
                <div className="space-y-1.5">
                  {brands.map((b) => {
                    const active = params.get('brand') === b.slug;
                    return (
                      <button
                        key={b._id}
                        type="button"
                        onClick={() => setFilter('brand', active ? '' : b.slug)}
                        className={`group flex w-full items-center justify-between py-1.5 text-left text-[13px] transition-all ${
                          active
                            ? 'font-semibold text-[#0a0a0a]'
                            : 'text-[#666661] hover:translate-x-0.5 hover:text-[#0a0a0a]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rotate-45 transition-all ${
                              active ? 'bg-[#0a0a0a]' : 'border border-[#0a0a0a]/30 bg-transparent group-hover:border-[#0a0a0a]'
                            }`}
                          />
                          <span className="truncate">{b.name}</span>
                        </span>
                        {active && <span className="text-[10px]">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </FilterSection>

              {/* Gender / Scent Family / Concentration / Availability */}
              {FILTERS.map((f) => (
                <FilterSection
                  key={f.key}
                  title={f.label}
                  activeValue={params.get(f.key)}
                  onReset={() => setFilter(f.key, '')}
                >
                  <div
                    className={
                      f.layout === 'grid-3'
                        ? 'grid grid-cols-3 gap-1.5'
                        : f.layout === 'grid-2'
                          ? 'grid grid-cols-2 gap-1.5'
                          : 'flex flex-wrap gap-1.5'
                    }
                  >
                    {f.options.map((o) => {
                      const value = typeof o === 'string' ? o : o.value;
                      const label = typeof o === 'string' ? o : o.label;
                      const active = params.get(f.key) === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setFilter(f.key, active ? '' : value)}
                          className={`whitespace-nowrap border px-3 py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.1em] transition-all duration-200 ${
                            active
                              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                              : 'border-[#e3e3de] bg-white text-[#555550] hover:border-[#0a0a0a] hover:text-[#0a0a0a]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </FilterSection>
              ))}

              {/* Price Range + Quick Presets */}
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
                        className={`border px-2 py-1.5 text-[10px] font-medium transition ${
                          active
                            ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                            : 'border-[#e3e3de] bg-white text-[#555550] hover:border-[#0a0a0a] hover:text-[#0a0a0a]'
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
                      placeholder="Min"
                      aria-label="Minimum price"
                      className="w-full border-b border-[#d6d6d0] bg-transparent px-1 py-2 text-xs tabular-nums outline-none focus:border-[#0a0a0a]"
                      value={minDraft}
                      onChange={(e) => setMinDraft(e.target.value)}
                    />
                    <span className="text-xs text-[#8f8f89]">—</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Max"
                      aria-label="Maximum price"
                      className="w-full border-b border-[#d6d6d0] bg-transparent px-1 py-2 text-xs tabular-nums outline-none focus:border-[#0a0a0a]"
                      value={maxDraft}
                      onChange={(e) => setMaxDraft(e.target.value)}
                    />
                  </div>
                  <Button type="submit" variant="primary" className="w-full py-2.5 text-[10px]">
                    Apply Price
                  </Button>
                </form>
              </FilterSection>

              <div className="mt-6 space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full py-2.5 text-[10px]"
                  onClick={() => {
                    setPriceRange(minDraft.trim(), maxDraft.trim());
                    setMobileFilters(false);
                  }}
                >
                  Show {data.total} Results
                </Button>
                {chips.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAll();
                      setMinDraft('');
                      setMaxDraft('');
                      setMobileFilters(false);
                    }}
                    className="block w-full py-1.5 text-center text-[10px] uppercase tracking-[0.18em] text-[#666661] hover:text-[#0a0a0a]"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="min-w-0">
            {data.products.length === 0 ? (
              <EmptyState title="No compositions match these filters">
                <Button variant="outline" className="mt-2 rounded-full" onClick={clearAll}>
                  Clear All Filters
                </Button>
              </EmptyState>
            ) : (
              <div
                className={`grid grid-cols-2 gap-4 sm:gap-5 ${
                  cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                }`}
              >
                {data.products.map((p) => (
                  <ProductCard key={p.id} product={p} />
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
    </div>
  );
}
