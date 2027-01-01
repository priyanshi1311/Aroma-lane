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
      className={`relative border-b py-14 backdrop-blur-sm md:py-24 ${
        isDark
          ? 'border-[#E0BC80]/25 bg-[#0E0C0A]/90 text-[#F5EFE6]'
          : 'border-[#886126]/20 bg-[#FAF7F2]/92 text-[#211B16]'
      }`}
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
          <p className={`eyebrow-label ${isDark ? 'text-[#E5C380]' : 'text-[#8C4716]'}`}>
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>Bespoke Coffret · 3 Compositions</span>
          </p>
          <h2 className="mt-3 font-display text-4xl font-normal leading-[1.06] text-[#0a0a0a] sm:text-5xl">
            Compose Your <em className={`italic ${isDark ? 'text-[#E5C380]' : 'text-[#9E6B24]'}`}>Discovery</em> Flight
          </h2>
          <p className={`mt-3 max-w-md text-sm leading-relaxed ${isDark ? 'text-[#E6DFD3]' : 'text-[#3D3731]'}`}>
            Curate three signatures into your personal discovery coffret and experience each trail before committing to a full flacon.
          </p>

          <div className="luxe-bevel mt-7 rounded-3xl border border-[#D4AF6A]/35 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.22em] ${isDark ? 'text-[#D6CFC2]' : 'text-[#4B453E]'}`}>
                Your Coffret ({pickedProducts.length}/3)
              </span>
              {pickedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className={`text-[11px] font-medium uppercase tracking-[0.16em] hover:underline ${isDark ? 'text-[#E5C380]' : 'text-[#8C4716]'}`}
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
                      className={`flex aspect-[3/4] flex-col items-center justify-center rounded-2xl border border-dashed p-2 text-center ${
                        isDark
                          ? 'border-[#E0BC80]/60 bg-[#1A1612]'
                          : 'border-[#886126]/55 bg-[#F2EBE0]'
                      }`}
                    >
                      <span className={`font-mono text-[11px] font-medium tracking-[0.16em] ${isDark ? 'text-[#E0BC80]' : 'text-[#886126]'}`}>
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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/40 to-transparent" />
                    <button
                      type="button"
                      onClick={() => toggleScent(p.id)}
                      aria-label={`Remove ${p.name}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0E0C0A]/85 text-xs text-[#FFF9F0] transition hover:bg-[#E0BC80] hover:text-[#171310]"
                    >
                      ×
                    </button>
                    <div className="absolute inset-x-2 bottom-2 text-[#FFF9F0]">
                      <p className="font-mono text-[10px] font-semibold text-[#E0BC80]">
                        N° 0{scents.findIndex((s) => s.id === p.id) + 1}
                      </p>
                      <p className="truncate font-display text-sm font-medium leading-tight">{p.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={pickedProducts.length < 3 || adding}
              onClick={addFlight}
              className="btn-ink btn-ink-light mt-5 flex h-12 w-full items-center justify-center rounded-full bg-[#D4AF6A] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#12100E] transition-all hover:bg-[#191512] hover:text-[#F5EFE6] disabled:cursor-not-allowed disabled:bg-[#E5CFA3] disabled:text-[#2B241E] disabled:opacity-80"
            >
              {adding
                ? 'Adding Flight…'
                : pickedProducts.length < 3
                  ? `Pick ${3 - pickedProducts.length} More Scent${3 - pickedProducts.length > 1 ? 's' : ''}`
                  : `Add 3-Vial Flight · ${inr(totalPrice)}`}
            </button>

            <Link
              to={giftHref}
              className={`mt-3.5 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition ${
                isDark
                  ? 'text-[#E5C380] hover:text-white'
                  : 'text-[#8C4716] hover:text-[#191512]'
              }`}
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
                    ? isDark
                      ? 'border-[#CDA86E] bg-[#CDA86E]/25 text-[#FFFFFF] shadow-lg'
                      : 'border-[#181512] bg-[#181512] text-[#FAF6EF] shadow-lg'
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
                  <p
                    className={`font-mono text-[9px] uppercase tracking-[0.18em] ${
                      active
                        ? 'text-[#E5C380]'
                        : isDark
                          ? 'text-[#D4AF6A]'
                          : 'text-[#8C4716]'
                    }`}
                  >
                    N° 0{i + 1} · {p.scentFamily || p.concentration || 'Extrait'}
                  </p>
                  <p className="mt-0.5 truncate font-display text-base font-medium sm:text-xl">
                    {p.name}
                  </p>
                  <p
                    className={`mt-0.5 truncate text-[11px] ${
                      active
                        ? isDark
                          ? 'text-[#E6DFD3]'
                          : 'text-[#FAF6EF]/80'
                        : isDark
                          ? 'text-[#C8BFB2]'
                          : 'text-[#5E554B]'
                    }`}
                  >
                    {p.brand?.name || 'AROMA LANE'} · {inr(p.fromPrice)}
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                    active
                      ? 'border-[#E0BC80] bg-[#E0BC80] text-[#171310]'
                      : isDark
                        ? 'border-[#E0BC80]/60 text-transparent'
                        : 'border-[#886126]/55 text-transparent'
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

const LAYERING_STEPS = [
  {
    num: '01',
    title: 'Choose Your Base',
    text: 'Start with a warm, rich fragrance like Oud, Amber or Musk.',
  },
  {
    num: '02',
    title: 'Add a Second Scent',
    text: 'Complement it with something fresh, floral or sweet.',
  },
  {
    num: '03',
    title: 'Make It Yours',
    text: 'Wear them together to discover your unique scent combination.',
  },
];

const EXAMPLE_PAIRINGS = [
  {
    label: 'Oud + Rose',
    summary: 'Rich, romantic and sophisticated.',
    baseKeys: ['oud', 'noir', 'wood', 'amber', 'desert'],
    topKeys: ['rose', 'petal', 'floral', 'magnolia', 'silk'],
  },
  {
    label: 'Vanilla + Musk',
    summary: 'Soft, warm and comforting.',
    baseKeys: ['vanilla', 'cacao', 'gourmand', 'amber', 'saffron'],
    topKeys: ['musk', 'silk', 'petal', 'white'],
  },
  {
    label: 'Citrus + Wood',
    summary: 'Fresh, clean and confident.',
    baseKeys: ['citrus', 'aquatic', 'tide', 'bergamot', 'coastal'],
    topKeys: ['wood', 'cedar', 'oud', 'desert', 'noir'],
  },
  {
    label: 'Amber + Floral',
    summary: 'Warm, elegant and inviting.',
    baseKeys: ['amber', 'saffron', 'transit', 'oriental'],
    topKeys: ['floral', 'petal', 'rose', 'magnolia', 'silk'],
  },
];

function matchProductIdx(scents, keywords, excludeIdx = -1) {
  let bestIdx = -1;
  let bestScore = -1;
  scents.forEach((p, i) => {
    if (i === excludeIdx) return;
    const hay = `${p.name || ''} ${p.scentFamily || ''} ${p.shortDescription || ''} ${(p.notes || []).join(' ')}`.toLowerCase();
    const score = keywords.reduce((s, kw) => s + (hay.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  });
  if (bestIdx >= 0) return bestIdx;
  return scents.findIndex((_, i) => i !== excludeIdx);
}

/**
 * Interactive Scent Layering Studio ("Two Scents. One Signature.")
 */
export function ScentLayeringSection({ pool = [] }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const dispatch = useDispatch();
  const scents = useMemo(() => getUniqueProducts(pool, 6), [pool]);
  const [baseIdx, setBaseIdx] = useState(0);
  const [topIdx, setTopIdx] = useState(1);
  const [activePreset, setActivePreset] = useState(0);
  const [adding, setAdding] = useState(false);

  if (scents.length < 2) return null;

  const base = scents[baseIdx] || scents[0];
  const top = scents[topIdx] || scents[1];
  const baseImg = resolveProductImages(base)[0]?.url;
  const topImg = resolveProductImages(top)[0]?.url;
  const rawTotal = Number(base.fromPrice || 0) + Number(top.fromPrice || 0);
  const privilegeTotal = Math.round(rawTotal * 0.9);

  const selectedPreset = activePreset !== null ? EXAMPLE_PAIRINGS[activePreset] : null;
  const combinationSmell = selectedPreset
    ? selectedPreset.summary
    : `A balanced blend of ${base.scentFamily || 'warm rich notes'} layered with ${top.scentFamily || 'fresh luminous notes'} for a signature everyday trail.`;

  function applyPreset(presetIdx) {
    const preset = EXAMPLE_PAIRINGS[presetIdx];
    if (!preset) return;
    const b = matchProductIdx(scents, preset.baseKeys);
    const t = matchProductIdx(scents, preset.topKeys, b);
    setBaseIdx(b >= 0 ? b : 0);
    setTopIdx(t >= 0 ? t : (b === 0 ? 1 : 0));
    setActivePreset(presetIdx);
  }

  async function addBothToBag() {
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
      dispatch(showToast('Both fragrances added to bag'));
    } catch (err) {
      dispatch(showToast(err?.message || 'Could not add pairing'));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section
      id="layering"
      className={`relative border-y py-14 backdrop-blur-md md:py-24 ${
        isDark
          ? 'border-[#CDA86E]/20 bg-[#141210]/78 text-[#F2EDE4]'
          : 'border-[#9E7A48]/20 bg-[#EFE8DC]/78 text-[#181512]'
      }`}
      data-lux="section"
    >
      <div className="container-pad relative z-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Copy + 3 Simple Steps + Example Combinations */}
        <div className="space-y-7 lg:col-span-5">
          <div>
            <p className={`eyebrow-label ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
              <BrandDiamond className="h-1.5 w-1.5" />
              <span>THE ART OF LAYERING</span>
            </p>
            <h2 className="mt-3 font-display text-4xl font-normal leading-[1.06] sm:text-5xl">
              Two Scents. <em className={`italic ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>One Signature.</em>
            </h2>
            <p className={`mt-3 max-w-md text-sm leading-relaxed ${isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
              Combine two fragrances to create a scent that&apos;s uniquely yours.
            </p>
          </div>

          {/* 3 Simple Steps */}
          <div className="space-y-3">
            {LAYERING_STEPS.map((step) => (
              <div
                key={step.num}
                className={`flex items-start gap-4 rounded-2xl border p-4 transition ${
                  isDark
                    ? 'border-[#CDA86E]/20 bg-[#161310]/85'
                    : 'border-[#9E7A48]/20 bg-white/85'
                }`}
              >
                <span
                  className={`shrink-0 font-mono text-xs font-semibold tracking-[0.16em] ${
                    isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'
                  }`}
                >
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-lg font-medium leading-snug">{step.title}</h3>
                  <p className={`mt-0.5 text-xs leading-relaxed ${isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Example Combinations */}
          <div>
            <p className={`mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
              Try a Popular Combination
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {EXAMPLE_PAIRINGS.map((preset, i) => {
                const isSelected = activePreset === i;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(i)}
                    className={`rounded-xl border p-3 text-left transition-all duration-200 ${
                      isSelected
                        ? isDark
                          ? 'border-[#CDA86E] bg-[#CDA86E]/20 text-[#F2EDE4] shadow-sm'
                          : 'border-[#181512] bg-[#181512] text-[#FAF6EF] shadow-sm'
                        : isDark
                          ? 'border-[#CDA86E]/20 bg-[#161310]/85 text-[#F2EDE4] hover:border-[#CDA86E]'
                          : 'border-[#9E7A48]/20 bg-white/90 text-[#181512] hover:border-[#9E7A48]'
                    }`}
                  >
                    <span className="block font-display text-base font-medium">{preset.label}</span>
                    <span
                      className={`mt-0.5 block text-[11px] leading-snug ${
                        isSelected
                          ? isDark
                            ? 'text-[#F2EDE4]/80'
                            : 'text-[#FAF6EF]/80'
                          : isDark
                            ? 'text-[#B8AFA2]'
                            : 'text-[#5E554B]'
                      }`}
                    >
                      {preset.summary}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Visual [ Base Bottle ] + [ Second Bottle ] = [ Your Signature Scent ] Stage */}
        <div className="lg:col-span-7">
          <div
            className={`luxe-bevel space-y-6 rounded-3xl border p-5 sm:p-8 ${
              isDark
                ? 'border-[#CDA86E]/30 bg-[#161310]/90 text-[#F2EDE4]'
                : 'border-[#9E7A48]/30 bg-white/95 text-[#181512]'
            }`}
          >
            {/* Visual Bottle Equation */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2.5 sm:gap-5">
              {/* Bottle 1: Base Perfume */}
              <div className="group min-w-0 space-y-2 text-center">
                <div
                  className={`relative aspect-[3/4] overflow-hidden rounded-2xl border ${
                    isDark ? 'border-[#CDA86E]/35 bg-[#12100E]' : 'border-[#9E7A48]/30 bg-[#FAF6EF]'
                  }`}
                >
                  {baseImg && (
                    <img
                      src={baseImg}
                      alt={base.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] backdrop-blur-md ${
                      isDark ? 'bg-[#0B0A09]/80 text-[#CDA86E]' : 'bg-[#FAF6EF]/90 text-[#181512]'
                    }`}
                  >
                    01 · Base
                  </span>
                </div>
                <p className="truncate font-display text-lg sm:text-xl">{base.name}</p>
                <p className={`font-mono text-xs ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
                  {inr(base.fromPrice)}
                </p>
              </div>

              {/* Subtle Gold Plus Symbol */}
              <div className="flex flex-col items-center justify-center self-center">
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 items-center justify-center rounded-full border font-display text-2xl sm:h-12 sm:w-12 ${
                    isDark
                      ? 'border-[#CDA86E]/45 bg-[#CDA86E]/15 text-[#CDA86E]'
                      : 'border-[#9E7A48]/45 bg-[#9E7A48]/10 text-[#9E7A48]'
                  }`}
                >
                  +
                </span>
              </div>

              {/* Bottle 2: Second Perfume */}
              <div className="group min-w-0 space-y-2 text-center">
                <div
                  className={`relative aspect-[3/4] overflow-hidden rounded-2xl border ${
                    isDark ? 'border-[#CDA86E]/35 bg-[#12100E]' : 'border-[#9E7A48]/30 bg-[#FAF6EF]'
                  }`}
                >
                  {topImg && (
                    <img
                      src={topImg}
                      alt={top.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] backdrop-blur-md ${
                      isDark ? 'bg-[#0B0A09]/80 text-[#CDA86E]' : 'bg-[#FAF6EF]/90 text-[#181512]'
                    }`}
                  >
                    02 · Second
                  </span>
                </div>
                <p className="truncate font-display text-lg sm:text-xl">{top.name}</p>
                <p className={`font-mono text-xs ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
                  {inr(top.fromPrice)}
                </p>
              </div>
            </div>

            {/* = Your Signature Scent Result Banner */}
            <div
              className={`rounded-2xl border p-4 sm:p-5 ${
                isDark ? 'border-[#CDA86E]/25 bg-[#0B0A09]/70' : 'border-[#9E7A48]/20 bg-[#FAF6EF]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
                  = Your Signature Scent
                </span>
                <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
                  {base.name} + {top.name}
                </span>
              </div>
              <p className="mt-2 font-display text-xl sm:text-2xl">{combinationSmell}</p>
            </div>

            {/* Swap Base or Second Perfume */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className={`mb-2 font-mono text-[10px] uppercase tracking-[0.18em] ${isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
                  Swap Base Perfume
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {scents.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setBaseIdx(i);
                        setActivePreset(null);
                      }}
                      className={`rounded-full border px-3 py-1 text-[11px] transition ${
                        baseIdx === i
                          ? isDark
                            ? 'border-[#CDA86E] bg-[#CDA86E] font-medium text-[#0B0A09]'
                            : 'border-[#181512] bg-[#181512] font-medium text-[#FAF6EF]'
                          : isDark
                            ? 'border-[#CDA86E]/25 text-[#F2EDE4]/80 hover:border-[#CDA86E]'
                            : 'border-[#9E7A48]/25 text-[#181512] hover:border-[#9E7A48]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className={`mb-2 font-mono text-[10px] uppercase tracking-[0.18em] ${isDark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
                  Swap Second Perfume
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {scents.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setTopIdx(i);
                        setActivePreset(null);
                      }}
                      className={`rounded-full border px-3 py-1 text-[11px] transition ${
                        topIdx === i
                          ? isDark
                            ? 'border-[#CDA86E] bg-[#CDA86E] font-medium text-[#0B0A09]'
                            : 'border-[#181512] bg-[#181512] font-medium text-[#FAF6EF]'
                          : isDark
                            ? 'border-[#CDA86E]/25 text-[#F2EDE4]/80 hover:border-[#CDA86E]'
                            : 'border-[#9E7A48]/25 text-[#181512] hover:border-[#9E7A48]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & CTAs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#CDA86E]/20 pt-5">
              <div>
                <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${isDark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
                  Pairing Privilege (10% Off)
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-display text-3xl font-medium">{inr(privilegeTotal)}</span>
                  <span className={`text-sm line-through ${isDark ? 'text-[#B8AFA2]/70' : 'text-[#8f8f89]'}`}>
                    {inr(rawTotal)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/collections/bestsellers"
                  className={`rounded-full border px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                    isDark
                      ? 'border-[#CDA86E]/40 text-[#F2EDE4] hover:border-[#CDA86E] hover:text-[#CDA86E]'
                      : 'border-[#9E7A48]/40 text-[#181512] hover:border-[#181512]'
                  }`}
                >
                  Explore Pairings
                </Link>
                <button
                  type="button"
                  disabled={adding}
                  onClick={addBothToBag}
                  className={`rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition active:scale-[0.98] disabled:opacity-40 ${
                    isDark
                      ? 'bg-[#CDA86E] text-[#0B0A09] hover:bg-[#F2EDE4]'
                      : 'bg-[#181512] text-[#FAF6EF] hover:bg-[#9E7A48]'
                  }`}
                >
                  {adding ? 'Adding Both…' : 'Add Both to Bag'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
