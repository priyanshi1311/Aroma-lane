import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveCollectionImage, resolveProductImages } from '../lib/media';
import { useTheme } from '../lib/theme';
import { BrandDiamond } from './BrandMark';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

function getUniqueProducts(pool = [], limit = 6) {
  const seen = new Set();
  const out = [];
  for (const p of pool) {
    const id = p?.id || p?._id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Section 01: Compose Your Discovery Flight (3-Vial Interactive Coffret Builder)
 */
export function DiscoveryFlightSection({ pool = [], giftHref = '/collections/gift-sets' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const dispatch = useDispatch();
  const scents = useMemo(() => getUniqueProducts(pool, 6), [pool]);
  const [selected, setSelected] = useState(() => scents.slice(0, 2).map((s) => s.id));
  const [adding, setAdding] = useState(false);

  if (scents.length < 3) return null;

  const pickedProducts = selected
    .map((id) => scents.find((s) => s.id === id))
    .filter(Boolean);

  const totalPrice = pickedProducts.reduce((sum, p) => sum + Number(p.fromPrice || 0), 0);

  function toggleScent(id) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        dispatch(showToast('Coffret holds 3 scents — remove one to swap'));
        return prev;
      }
      return [...prev, id];
    });
  }

  async function addFlight() {
    if (pickedProducts.length < 3 || adding) return;
    setAdding(true);
    try {
      for (const p of pickedProducts) {
        if (p.defaultSku) {
          await dispatch(addToCart({ productId: p.id, sku: p.defaultSku, qty: 1 })).unwrap();
        }
      }
      dispatch(openCart());
      dispatch(showToast('3-Vial Discovery Flight added to bag'));
    } catch (err) {
      dispatch(showToast(err?.message || 'Could not add discovery flight'));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section
      id="flight"
      className="relative border-b border-[#D4AF6A]/20 bg-[#f7f7f5]/65 py-14 backdrop-blur-sm md:py-24"
      data-lux="section"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 select-none font-display text-[7rem] italic leading-none text-[#D4AF6A]/[0.07] md:text-[11rem]"
      >
        01
      </span>

      <div className="container-pad relative z-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Sticky Coffret Builder */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <p className="eyebrow-label text-[#8C4716]">
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>Bespoke Coffret · 3 Compositions</span>
          </p>
          <h2 className="mt-3 font-display text-4xl font-normal leading-[1.06] text-[#0a0a0a] sm:text-5xl">
            Compose Your <em className="italic text-[#D4AF6A]">Discovery</em> Flight
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#666661]">
            Curate three signatures into your personal discovery coffret and experience each trail before committing to a full flacon.
          </p>

          <div className="luxe-bevel mt-7 rounded-3xl border border-[#D4AF6A]/35 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#666661]">
                Your Coffret ({pickedProducts.length}/3)
              </span>
              {pickedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C4716] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((slotIdx) => {
                const p = pickedProducts[slotIdx];
                const img = p ? resolveProductImages(p)[0]?.url : '';
                if (!p) {
                  return (
                    <div
                      key={slotIdx}
                      className="flex aspect-[3/4] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4AF6A]/45 bg-[#f7f7f5]/70 p-2 text-center"
                    >
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#8C4716]/75">
                        VIAL 0{slotIdx + 1}
                      </span>
                    </div>
                  );
                }
                return (
                  <div
                    key={p.id}
                    className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#D4AF6A]/40 bg-[#12100E]"
                  >
                    {img && (
                      <img
                        src={img}
                        alt={p.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100E] via-[#12100E]/45 to-transparent" />
                    <button
                      type="button"
                      onClick={() => toggleScent(p.id)}
                      aria-label={`Remove ${p.name}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#12100E]/80 text-xs text-white transition hover:bg-[#D4AF6A] hover:text-[#12100E]"
                    >
                      ×
                    </button>
                    <div className="absolute inset-x-2 bottom-2 text-white">
                      <p className="font-mono text-[9px] text-[#D4AF6A]">
                        N° 0{scents.findIndex((s) => s.id === p.id) + 1}
                      </p>
                      <p className="truncate font-display text-sm leading-tight">{p.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={pickedProducts.length < 3 || adding}
              onClick={addFlight}
              className="btn-ink btn-ink-light mt-5 flex h-12 w-full items-center justify-center rounded-full bg-[#D4AF6A] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#12100E] transition-all hover:bg-[#191512] hover:text-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {adding
                ? 'Adding Flight…'
                : pickedProducts.length < 3
                  ? `Pick ${3 - pickedProducts.length} More Scent${3 - pickedProducts.length > 1 ? 's' : ''}`
                  : `Add 3-Vial Flight · ${inr(totalPrice)}`}
            </button>

            <Link
              to={giftHref}
              className="mt-3.5 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C4716] transition hover:text-[#191512]"
            >
              <span>Explore All Gift Boxed Edits</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        {/* Right 2-Column Selectable Scent Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {scents.map((p, i) => {
            const active = selected.includes(p.id);
            const img = resolveProductImages(p)[0]?.url;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleScent(p.id)}
                className={`group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300 sm:gap-4 sm:p-4 ${
                  active
                    ? 'border-[#CDA86E] bg-[#CDA86E]/20 text-[#F2EDE4] shadow-lg'
                    : isDark
                      ? 'border-[#CDA86E]/25 bg-[#161310] text-[#F2EDE4] hover:-translate-y-0.5 hover:border-[#CDA86E]'
                      : 'border-[#9E7A48]/25 bg-white text-[#181512] hover:-translate-y-0.5 hover:border-[#9E7A48]'
                }`}
              >
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#12100E] sm:h-20 sm:w-16">
                  {img && (
                    <img
                      src={img}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`font-mono text-[9px] uppercase tracking-[0.18em] ${active ? 'text-[#D4AF6A]' : 'text-[#8C4716]'}`}>
                    N° 0{i + 1} · {p.scentFamily || p.concentration || 'Extrait'}
                  </p>
                  <p className="mt-0.5 truncate font-display text-base font-medium sm:text-xl">
                    {p.name}
                  </p>
                  <p className={`mt-0.5 truncate text-[11px] ${active || isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
                    {p.brand?.name || 'AROMA LANE'} · {inr(p.fromPrice)}
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs transition ${
                    active
                      ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#12100E]'
                      : 'border-[#D4AF6A]/45 text-transparent'
                  }`}
                >
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Horizontal Swipeable Editorial Plates (Inspired by "Notes from the Grasse Lab")
 */
export function NotesArchiveSection({ items = [] }) {
  const trackRef = useRef(null);
  const plates = useMemo(() => items.slice(0, 5), [items]);

  if (!plates.length) return null;

  const pan = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section
      id="archive"
      className="relative border-b border-[#D4AF6A]/20 bg-white/55 py-14 backdrop-blur-sm md:py-24"
      data-lux="section"
    >
      <div className="container-pad">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D4AF6A]/20 pb-6 md:mb-12">
          <div>
            <p className="eyebrow-label text-[#8C4716]">
              <BrandDiamond className="h-1.5 w-1.5" />
              <span>Studio Archive · Plates I — {ROMAN[plates.length - 1] || 'V'}</span>
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal leading-[1.06] text-[#0a0a0a] sm:text-5xl">
              Notes from the <em className="italic text-[#D4AF6A]">Atelier</em>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-[#666661] md:inline">
              Scroll Horizontally →
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#666661] md:hidden">
              Swipe Plates →
            </span>
            <button
              type="button"
              onClick={() => pan(-1)}
              aria-label="Scroll plates left"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-white/80 text-xs text-[#191512] transition hover:bg-[#D4AF6A] hover:text-[#12100E]"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => pan(1)}
              aria-label="Scroll plates right"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-white/80 text-xs text-[#191512] transition hover:bg-[#D4AF6A] hover:text-[#12100E]"
            >
              →
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 pt-2 no-scrollbar md:gap-7"
        >
          {plates.map((c, idx) => {
            const img = resolveCollectionImage(c);
            return (
              <figure
                key={c._id || idx}
                className={`group w-[76vw] max-w-[300px] shrink-0 snap-start sm:w-[310px] md:w-[340px] ${
                  idx % 2 === 1 ? 'md:translate-y-3' : 'md:-translate-y-1'
                }`}
              >
                <div className="h-[310px] overflow-hidden rounded-2xl border border-[#D4AF6A]/30 bg-[#12100E] shadow-2xl md:h-[360px]">
                  {img && (
                    <img
                      src={img}
                      alt={c.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                </div>
                <figcaption className="mt-4 flex items-start justify-between gap-4 px-1">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8C4716]">
                      Plate {ROMAN[idx] || idx + 1}
                    </p>
                    <p className="mt-0.5 font-display text-xl text-[#0a0a0a] sm:text-2xl">{c.name}</p>
                  </div>
                  {c.description && (
                    <p className="max-w-[165px] text-right text-[11px] leading-snug text-[#666661]">
                      {c.description}
                    </p>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Interactive Scent Layering Studio ("Pair a resin anchor with a luminous lift.")
 */
export function ScentLayeringSection({ pool = [] }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const dispatch = useDispatch();
  const scents = useMemo(() => getUniqueProducts(pool, 6), [pool]);
  const [baseIdx, setBaseIdx] = useState(0);
  const [topIdx, setTopIdx] = useState(1);
  const [adding, setAdding] = useState(false);

  if (scents.length < 2) return null;

  const base = scents[baseIdx] || scents[0];
  const top = scents[topIdx] || scents[1];
  const baseImg = resolveProductImages(base)[0]?.url;
  const topImg = resolveProductImages(top)[0]?.url;
  const rawTotal = Number(base.fromPrice || 0) + Number(top.fromPrice || 0);
  const privilegeTotal = Math.round(rawTotal * 0.9);

  const accords = Array.from(
    new Set(
      [
        base.scentFamily,
        top.scentFamily,
        base.concentration,
        top.concentration,
        ...(base.notes || []),
        ...(top.notes || []),
      ].filter(Boolean)
    )
  ).slice(0, 6);

  async function addLayeredDuo() {
    if (adding) return;
    setAdding(true);
    try {
      if (base.defaultSku) {
        await dispatch(addToCart({ productId: base.id, sku: base.defaultSku, qty: 1 })).unwrap();
      }
      if (top.defaultSku) {
        await dispatch(addToCart({ productId: top.id, sku: top.defaultSku, qty: 1 })).unwrap();
      }
      dispatch(openCart());
      dispatch(showToast('Layered Duo added to bag'));
    } catch (err) {
      dispatch(showToast(err?.message || 'Could not add duo'));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section
      id="layering"
      className="relative border-y border-[#D4AF6A]/20 bg-[#f7f7f5]/80 py-14 backdrop-blur-md md:py-24"
      data-lux="section"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 select-none font-display text-[7rem] italic leading-none text-[#D4AF6A]/[0.07] md:text-[11rem]"
      >
        07
      </span>

      <div className="container-pad relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Interactive Pairing Selectors */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <p className="eyebrow-label text-[#8C4716]">
              <BrandDiamond className="h-1.5 w-1.5" />
              <span>Bespoke Duo · Scent Layering Studio</span>
            </p>
            <h2 className="mt-3 font-display text-4xl font-normal leading-[1.06] text-[#0a0a0a] sm:text-5xl">
              Pair a resin anchor with a <em className="italic text-[#D4AF6A]">luminous</em> lift.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#666661]">
              Layer two compositions to build a signature sillage — deep woods at the pulse points, radiant florals or citrus at the collar.
            </p>
          </div>

          <div>
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666661]">
              01 · Select Base Anchor (2 Sprays on Pulse Points)
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {scents.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setBaseIdx(i)}
                  className={`rounded-xl border p-3 text-left transition ${
                    baseIdx === i
                      ? 'border-[#CDA86E] bg-[#CDA86E]/25 text-[#F2EDE4] shadow-sm'
                      : isDark
                        ? 'border-[#CDA86E]/25 bg-[#161310] text-[#F2EDE4] hover:border-[#CDA86E]'
                        : 'border-[#9E7A48]/25 bg-white text-[#181512] hover:border-[#9E7A48]'
                  }`}
                >
                  <span className={`block font-mono text-[9px] ${baseIdx === i ? 'text-[#D4AF6A]' : 'text-[#8C4716]'}`}>
                    N° 0{i + 1}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-base">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#666661]">
              02 · Select Top Lift (1 Mist Over Collar)
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {scents.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTopIdx(i)}
                  className={`rounded-xl border p-3 text-left transition ${
                    topIdx === i
                      ? 'border-[#CDA86E] bg-[#CDA86E] text-[#0B0A09] shadow-sm'
                      : isDark
                        ? 'border-[#CDA86E]/25 bg-[#161310] text-[#F2EDE4] hover:border-[#CDA86E]'
                        : 'border-[#9E7A48]/25 bg-white text-[#181512] hover:border-[#9E7A48]'
                  }`}
                >
                  <span className={`block font-mono text-[9px] ${topIdx === i ? 'text-[#12100E]/75' : 'text-[#8C4716]'}`}>
                    N° 0{i + 1}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-base">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Pairing Summary Card */}
        <div className="lg:col-span-6">
          <div className="luxe-bevel space-y-6 rounded-3xl border border-[#D4AF6A]/35 bg-white p-7 shadow-sm sm:p-9">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center -space-x-5">
                <div className="h-24 w-20 overflow-hidden rounded-2xl border-2 border-[#D4AF6A] bg-[#12100E] shadow-lg">
                  {baseImg && <img src={baseImg} alt={base.name} className="h-full w-full object-cover" />}
                </div>
                <div className="h-24 w-20 overflow-hidden rounded-2xl border-2 border-[#191512] bg-[#12100E] shadow-lg">
                  {topImg && <img src={topImg} alt={top.name} className="h-full w-full object-cover" />}
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C4716]">
                  Custom Pairing
                </p>
                <p className="mt-1 font-mono text-xs text-[#666661]">
                  N° 0{baseIdx + 1} × N° 0{topIdx + 1}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-3xl text-[#0a0a0a] sm:text-4xl">
                {base.name} <em className="italic text-[#D4AF6A]">×</em> {top.name}
              </h3>
              <p className="mt-2 text-sm text-[#666661]">
                Ritual: Apply two sprays of <strong className="text-[#0a0a0a]">{base.name}</strong> to warm pulse points, then mist <strong className="text-[#0a0a0a]">{top.name}</strong> lightly over the collar.
              </p>
            </div>

            {accords.length > 0 && (
              <div className="rounded-2xl border border-[#D4AF6A]/25 bg-[#f7f7f5]/70 p-4">
                <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666661]">
                  Merged Accord Spectrum
                </p>
                <div className="flex flex-wrap gap-2">
                  {accords.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-[#D4AF6A]/35 bg-white px-3 py-1 text-xs font-medium text-[#191512]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D4AF6A]/20 pt-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C4716]">
                  Pairing Privilege (10% Off)
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-display text-3xl font-medium text-[#0a0a0a]">
                    {inr(privilegeTotal)}
                  </span>
                  <span className="text-sm text-[#8f8f89] line-through">{inr(rawTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={adding}
                onClick={addLayeredDuo}
                className="btn-ink btn-ink-light rounded-full bg-[#191512] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5EFE6] transition hover:bg-[#D4AF6A] hover:text-[#12100E] disabled:opacity-40"
              >
                {adding ? 'Adding Duo…' : '+ Add Layered Duo'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
