import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { Badge } from './ui';

function BagIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M6.5 8.5h11l-.7 11H7.2l-.7-11Z" strokeLinejoin="round" />
      <path d="M9 8.5V7.2A3 3 0 0 1 12 4.2a3 3 0 0 1 3 3v1.3" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

export default function ProductCard({ product, dark = false }) {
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
      className={`group flex h-full flex-col transition-all duration-500 ${
        dark
          ? 'border border-white/12 bg-[#111110] text-white hover:border-white/40 hover:-translate-y-1'
          : 'border border-[#e3e3de] bg-white text-[#0a0a0a] hover:border-[#0a0a0a] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.07)]'
      }`}
    >
      {/* Clean Unobstructed Image Frame */}
      <div className={`relative overflow-hidden ${dark ? 'bg-[#1a1a18]' : 'bg-[#f4f4f2]'}`}>
        <Link to={`/products/${product.slug}`} className="relative block aspect-[3/4] overflow-hidden">
          {primary ? (
            <img
              src={primary}
              alt={product.name}
              className="h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]"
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
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-[900ms] ease-out group-hover:scale-[1.04] group-hover:opacity-100"
              loading="lazy"
            />
          )}

          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
            {product.discountPercent > 0 && (
              <Badge tone={dark ? 'light' : 'dark'}>−{product.discountPercent}%</Badge>
            )}
            {product.newArrival && <Badge tone="soft">New</Badge>}
            {product.bestseller && <Badge tone={dark ? 'soft' : 'dark'}>Bestseller</Badge>}
            {!product.inStock && <Badge tone="danger">Sold out</Badge>}
          </div>
        </Link>
      </div>

      {/* Product Details + Clean Architectural Action Bar */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <p
            className={`truncate text-[9px] font-medium uppercase tracking-[0.16em] sm:tracking-[0.22em] ${
              dark ? 'text-white/55' : 'text-[#666661]'
            }`}
          >
            {product.brand?.name || 'AROMA LANE'}
          </p>
          {product.concentration && (
            <span
              className={`shrink-0 text-[9px] uppercase tracking-[0.12em] ${
                dark ? 'text-white/45' : 'text-[#8f8f89]'
              }`}
            >
              {product.concentration}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className={`mt-1 line-clamp-1 font-display text-base leading-snug transition-opacity duration-300 group-hover:opacity-75 sm:mt-1.5 sm:text-[1.35rem] ${
            dark ? 'text-white' : 'text-[#0a0a0a]'
          }`}
        >
          {product.name}
        </Link>

        <div
          className={`mt-2.5 flex items-baseline justify-between gap-1.5 border-t pt-2 sm:mt-3 sm:pt-2.5 ${
            dark ? 'border-white/10' : 'border-[#ecece7]'
          }`}
        >
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xs font-semibold tabular-nums sm:text-sm ${dark ? 'text-white' : 'text-[#0a0a0a]'}`}>
              {inr(product.fromPrice)}
            </span>
            {product.fromMrp > product.fromPrice && (
              <span className={`text-[10px] tabular-nums line-through sm:text-[11px] ${dark ? 'text-white/40' : 'text-[#8f8f89]'}`}>
                {inr(product.fromMrp)}
              </span>
            )}
          </div>
          {product.ratingCount > 0 && (
            <span className={`text-[10px] tracking-wider ${dark ? 'text-white/55' : 'text-[#666661]'}`}>
              ★ {Number(product.ratingAvg).toFixed(1)}
            </span>
          )}
        </div>

        {/* Minimal Split Add-to-Cart + View Row */}
        <div className="mt-auto grid grid-cols-[1fr_auto] items-center gap-1.5 pt-2.5 sm:gap-2 sm:pt-3">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`btn-ink flex h-9 items-center justify-center gap-1.5 border px-2 text-[11px] font-medium tracking-wide disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-3 ${
              dark
                ? 'btn-ink-dark border-white/30 bg-white text-[#0a0a0a] hover:border-white hover:text-white'
                : 'btn-ink-light border-[#0a0a0a] bg-[#0a0a0a] text-white hover:text-[#0a0a0a]'
            }`}
          >
            <BagIcon />
            <span className="truncate">{product.inStock ? 'Add to Cart' : 'Sold Out'}</span>
          </button>

          <button
            type="button"
            onClick={openQuickView}
            aria-label={`View ${product.name}`}
            title="Quick View"
            className={`flex h-9 items-center justify-center gap-1.5 border px-2.5 text-[11px] font-medium transition-all duration-300 sm:h-10 sm:px-3 ${
              dark
                ? 'border-white/25 bg-transparent text-white hover:border-white hover:bg-white hover:text-[#0a0a0a]'
                : 'border-[#d6d6d0] bg-transparent text-[#0a0a0a] hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
            }`}
          >
            <EyeIcon />
            <span className="hidden sm:inline">View</span>
          </button>
        </div>
      </div>
    </article>
  );
}
