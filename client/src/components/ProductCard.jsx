import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { useTheme } from '../lib/theme';

function PlusIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProductCard({ product, dark: forceDark = false, compact = false }) {
  const { theme } = useTheme();
  const dark = forceDark || theme === 'dark';
  const dispatch = useDispatch();
  const images = resolveProductImages(product);
  const primary = images[0]?.url;
  const secondary = images[1]?.url || primary;

  async function quickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock || !product.defaultSku) {
      dispatch(showToast('Out of stock'));
      return;
    }
    try {
      await dispatch(addToCart({ productId: product.id, sku: product.defaultSku, qty: 1 })).unwrap();
      dispatch(openCart());
      dispatch(showToast('Added to bag'));
    } catch (err) {
      dispatch(showToast(err.message || 'Could not add'));
    }
  }

  function openQuickView(e) {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickView({ ...product, images }));
  }

  const notesText =
    Array.isArray(product.notes) && product.notes.length
      ? product.notes.slice(0, 3).join(' · ')
      : product.shortDescription || product.concentration || 'Authentic Sealed Composition';

  return (
    <article
      className={`luxe-bevel group flex h-full flex-col overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${
        dark
          ? 'border-[#CDA86E]/25 bg-[#14110E]/74 text-[#F2EDE4] hover:border-[#CDA86E]/65 hover:bg-[#14110E]/86'
          : 'border-[#9E7A48]/25 bg-white/84 text-[#181512] hover:border-[#9E7A48]/65 hover:bg-white/95'
      }`}
    >
      {/* Full-Bleed Portrait Image Showcase */}
      <div
        className={`relative overflow-hidden ${compact ? 'aspect-[4/4.2]' : 'aspect-[4/5]'} bg-transparent`}
      >
        <Link to={`/products/${product.slug}`} className="relative block h-full w-full overflow-hidden">
          {primary ? (
            <img
              src={primary}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-[10px] uppercase tracking-[0.22em] text-[#5E554B]">
              No image
            </div>
          )}

          {secondary && secondary !== primary && (
            <img
              src={secondary}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
              loading="lazy"
            />
          )}

          {/* Subtle Top-Left Badges (padded right so never overlaps Quick View icon) */}
          <div className="pointer-events-none absolute left-2.5 right-12 top-2.5 z-10 flex flex-wrap gap-1.5">
            {product.discountPercent > 0 && (
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide backdrop-blur-md ${
                  dark ? 'bg-[#CDA86E] text-[#0B0A09]' : 'bg-[#9E7A48] text-[#FAF6EF]'
                }`}
              >
                −{product.discountPercent}%
              </span>
            )}
            {product.bestseller && (
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] backdrop-blur-md ${
                  dark
                    ? 'border-[#CDA86E]/40 bg-[#0B0A09]/80 text-[#CDA86E]'
                    : 'border-[#9E7A48]/30 bg-[#FAF6EF]/90 text-[#181512]'
                }`}
              >
                Bestseller
              </span>
            )}
            {!product.inStock && (
              <span className="rounded-full bg-rose-800 px-2.5 py-0.5 font-mono text-[10px] text-white">
                Sold out
              </span>
            )}
          </div>
        </Link>

        {/* Top-Right Floating Quick Inspect */}
        <button
          type="button"
          onClick={openQuickView}
          aria-label={`Quick inspect ${product.name}`}
          title="Quick View"
          className={`absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 ${
            dark
              ? 'border-[#CDA86E]/25 bg-[#0B0A09]/85 text-[#F2EDE4] hover:bg-[#F2EDE4] hover:text-[#0B0A09]'
              : 'border-[#9E7A48]/25 bg-[#FAF6EF]/85 text-[#181512] hover:bg-[#181512] hover:text-[#FAF6EF]'
          }`}
        >
          <EyeIcon />
        </button>
      </div>

      {/* Card Body */}
      <div
        className={`flex flex-1 flex-col justify-between ${
          compact ? 'space-y-2.5 p-3 sm:p-4' : 'space-y-3.5 p-4 sm:p-5'
        }`}
      >
        <div className="space-y-1.5">
          {/* Family & Concentration / Rating */}
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className={`truncate ${dark ? 'text-[#CDA86E]' : 'text-[#9E7A48]'}`}>
              {product.scentFamily || product.brand?.name || 'Atelier'}
            </span>
            <span className={`shrink-0 ${dark ? 'text-[#B8AFA2]' : 'text-[#5E554B]'}`}>
              {product.concentration || (product.ratingCount > 0 ? `★ ${Number(product.ratingAvg).toFixed(1)}` : 'Extrait')}
            </span>
          </div>

          {/* Title + Price */}
          <div className="flex items-baseline justify-between gap-2">
            <Link
              to={`/products/${product.slug}`}
              className={`line-clamp-2 font-display font-normal leading-tight transition-colors ${
                compact ? 'text-[15px] sm:text-lg' : 'text-lg sm:text-[24px]'
              } ${
                dark
                  ? 'text-[#F2EDE4] hover:text-[#CDA86E]'
                  : 'text-[#181512] hover:text-[#9E7A48]'
              }`}
            >
              {product.name}
            </Link>
            <span
              className={`shrink-0 font-mono font-medium tabular-nums ${
                compact ? 'text-xs sm:text-sm' : 'text-sm'
              } ${dark ? 'text-[#F2EDE4]' : 'text-[#181512]'}`}
            >
              {inr(product.fromPrice)}
            </span>
          </div>

          {/* Notes Line */}
          <p
            className={`truncate font-mono text-[10px] tracking-[0.05em] ${
              dark ? 'text-[#CDA86E]/85' : 'text-[#9E7A48]/90'
            }`}
          >
            {notesText}
          </p>
        </div>

        {/* Bottom Action Row */}
        <div
          className={`flex items-center gap-2 border-t pt-3 ${
            dark ? 'border-[#CDA86E]/15' : 'border-[#9E7A48]/15'
          }`}
        >
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full font-medium uppercase tracking-[0.16em] transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
              compact ? 'px-3 py-2 text-[10px]' : 'px-4 py-2.5 text-[11px]'
            } ${
              dark
                ? 'bg-[#F2EDE4] text-[#0B0A09] hover:bg-[#CDA86E] hover:text-[#0B0A09]'
                : 'bg-[#181512] text-[#FAF6EF] hover:bg-[#9E7A48] hover:text-[#FAF6EF]'
            }`}
          >
            <PlusIcon />
            <span className="truncate">{product.inStock ? 'Add to Bag' : 'Sold Out'}</span>
          </button>

          <Link
            to={`/products/${product.slug}`}
            aria-label={`View ${product.name} details`}
            className={`flex shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
              compact ? 'h-8 w-8' : 'h-10 w-10'
            } ${
              dark
                ? 'border-[#CDA86E]/25 text-[#F2EDE4] hover:border-[#CDA86E] hover:text-[#CDA86E]'
                : 'border-[#9E7A48]/25 text-[#181512] hover:border-[#9E7A48] hover:text-[#9E7A48]'
            }`}
          >
            <ArrowUpRightIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}
