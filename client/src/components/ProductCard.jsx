import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { useTheme } from '../lib/theme';

function BagIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6.5 8.5h11l-.7 11H7.2l-.7-11Z" strokeLinejoin="round" />
      <path d="M9 8.5V7.2A3 3 0 0 1 12 4.2a3 3 0 0 1 3 3v1.3" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.6" />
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
      dispatch(showToast('Added to cart'));
    } catch (err) {
      dispatch(showToast(err.message || 'Could not add'));
    }
  }

  function openQuickView(e) {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickView({ ...product, images }));
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl backdrop-blur-md transition-all duration-500 ease-out hover:-translate-y-2.5 ${
        dark
          ? 'border border-[#D4AF6A]/28 bg-[#191512]/92 text-[#F5EFE6] shadow-[0_14px_40px_rgba(0,0,0,0.55)] hover:border-[#D4AF6A]/80 hover:shadow-[0_24px_60px_rgba(212,175,106,0.22)]'
          : 'border border-[#D8CCBA] bg-white/94 text-[#191512] shadow-[0_8px_28px_rgba(25,21,18,0.08)] hover:border-[#D4AF6A] hover:shadow-[0_24px_50px_rgba(212,175,106,0.24)]'
      }`}
    >
      {/* Rounded Luxury Image Showcase */}
      <div className={`perfume-sheen relative overflow-hidden rounded-xl ${compact ? 'm-1.5' : 'm-2'} ${dark ? 'bg-[#241E19]' : 'bg-[#F2EBE0]'}`}>
        <Link to={`/products/${product.slug}`} className={`relative block overflow-hidden ${compact ? 'aspect-[4/4.2]' : 'aspect-[4/5]'}`}>
          {primary ? (
            <img
              src={primary}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.24em] text-[#666661]">
              No image
            </div>
          )}

          {secondary && secondary !== primary && (
            <img
              src={secondary}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-[900ms] ease-out group-hover:scale-105 group-hover:opacity-100"
              loading="lazy"
            />
          )}

          {/* Subtle gradient vignette on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          {/* Modern Rounded Pill Badges */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
            {product.discountPercent > 0 && (
              <span className="rounded-full bg-[#8C4716]/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#F5EFE6] backdrop-blur-md">
                −{product.discountPercent}%
              </span>
            )}
            {product.newArrival && (
              <span className="rounded-full bg-[#F5EFE6]/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#191512] shadow-sm backdrop-blur-md">
                New
              </span>
            )}
            {product.bestseller && (
              <span className="rounded-full bg-[#D4AF6A] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#191512] shadow-sm">
                Bestseller
              </span>
            )}
            {!product.inStock && (
              <span className="rounded-full bg-rose-700 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                Sold out
              </span>
            )}
          </div>
        </Link>

        {/* Floating Quick View Icon */}
        <button
          type="button"
          onClick={openQuickView}
          aria-label={`Quick view ${product.name}`}
          title="Quick View"
          className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95 ${
            dark
              ? 'border-white/25 bg-[#0a0a0a]/80 text-white hover:border-white hover:bg-white hover:text-[#0a0a0a]'
              : 'border-[#e3e3de] bg-white/90 text-[#0a0a0a] shadow-sm hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
          }`}
        >
          <EyeIcon />
        </button>
      </div>

      {/* Card Body */}
      <div className={`flex flex-1 flex-col ${compact ? 'px-2.5 pb-3 pt-1.5 sm:px-3 sm:pb-3.5' : 'px-3.5 pb-4 pt-2 sm:px-4 sm:pb-5'}`}>
        <div className="flex items-center justify-between gap-2">
          <p
            className={`truncate text-[10px] font-semibold uppercase tracking-[0.18em] ${
              dark ? 'text-[#D4AF6A]' : 'text-[#8C4716]'
            }`}
          >
            {product.brand?.name || 'AROMA LANE'}
          </p>
          {product.ratingCount > 0 && (
            <span className={`shrink-0 text-[11px] font-semibold ${dark ? 'text-[#F5EFE6]/85' : 'text-[#4A4138]'}`}>
              ★ {Number(product.ratingAvg).toFixed(1)}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className={`mt-1 line-clamp-1 font-display font-medium leading-snug transition-colors duration-300 ${
            compact ? 'text-base sm:text-lg' : 'text-lg sm:text-[1.35rem]'
          } ${
            dark
              ? 'text-white group-hover:text-white/80'
              : 'text-[#0a0a0a] group-hover:text-[#555550]'
          }`}
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-bold tabular-nums ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} ${dark ? 'text-white' : 'text-[#0a0a0a]'}`}>
              {inr(product.fromPrice)}
            </span>
            {product.fromMrp > product.fromPrice && (
              <span className={`text-xs tabular-nums line-through ${dark ? 'text-white/40' : 'text-[#9b958e]'}`}>
                {inr(product.fromMrp)}
              </span>
            )}
          </div>
          {product.concentration && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[9px] font-medium ${
                dark ? 'border-white/15 text-white/60' : 'border-[#e3dfd7] text-[#666661]'
              }`}
            >
              {product.concentration}
            </span>
          )}
        </div>

        {/* Sleek Full-Width Action Button */}
        <div className={`mt-auto ${compact ? 'pt-2.5' : 'pt-3.5'}`}>
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`btn-ink flex w-full items-center justify-center gap-2 rounded-lg px-3 font-semibold uppercase tracking-[0.16em] transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
              compact ? 'h-8 text-[10px]' : 'h-10 text-[11px]'
            } ${
              dark
                ? 'btn-ink-light border border-[#D4AF6A] bg-[#D4AF6A] text-[#191512] shadow-[0_6px_18px_rgba(212,175,106,0.22)]'
                : 'btn-ink-light border border-[#191512] bg-[#191512] text-[#F5EFE6] shadow-[0_6px_18px_rgba(25,21,18,0.14)] hover:border-[#D4AF6A] hover:text-[#191512]'
            }`}
          >
            <BagIcon />
            <span>{product.inStock ? 'Add to Bag' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
