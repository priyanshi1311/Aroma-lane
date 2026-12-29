import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { Badge } from './ui';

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
      className={`group flex h-full flex-col transition-all duration-300 ${
        dark
          ? 'border border-white/15 bg-[#111110] text-white hover:border-white/50'
          : 'border border-[#deded8] bg-white text-[#0a0a0a] hover:border-[#0a0a0a] hover:shadow-[0_14px_32px_rgba(0,0,0,0.07)]'
      }`}
    >
      {/* Clean Unobstructed Image with Glossy Sheen */}
      <div className={`perfume-sheen relative overflow-hidden ${dark ? 'bg-[#1a1a18]' : 'bg-[#f4f4f2]'}`}>
        <Link to={`/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden">
          {primary ? (
            <img
              src={primary}
              alt={product.name}
              className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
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
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
              loading="lazy"
            />
          )}

          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1 sm:left-3 sm:top-3">
            {product.discountPercent > 0 && (
              <Badge tone={dark ? 'light' : 'dark'}>−{product.discountPercent}%</Badge>
            )}
            {product.newArrival && <Badge tone="soft">New</Badge>}
            {product.bestseller && <Badge tone={dark ? 'soft' : 'dark'}>Bestseller</Badge>}
            {!product.inStock && <Badge tone="danger">Sold out</Badge>}
          </div>
        </Link>
      </div>

      {/* Product Info + High-Contrast Action Buttons */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`truncate text-[10px] font-medium tracking-wider ${
              dark ? 'text-white/60' : 'text-[#666661]'
            }`}
          >
            {product.brand?.name || 'AROMA LANE'}
          </p>
          {product.concentration && (
            <span
              className={`shrink-0 text-[10px] font-medium ${
                dark ? 'text-white/50' : 'text-[#8f8f89]'
              }`}
            >
              {product.concentration}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className={`mt-1 line-clamp-1 font-display text-lg font-medium leading-snug transition-opacity group-hover:opacity-75 sm:text-[1.35rem] ${
            dark ? 'text-white' : 'text-[#0a0a0a]'
          }`}
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-semibold tabular-nums sm:text-base ${dark ? 'text-white' : 'text-[#0a0a0a]'}`}>
              {inr(product.fromPrice)}
            </span>
            {product.fromMrp > product.fromPrice && (
              <span className={`text-xs tabular-nums line-through ${dark ? 'text-white/40' : 'text-[#8f8f89]'}`}>
                {inr(product.fromMrp)}
              </span>
            )}
          </div>
          {product.ratingCount > 0 && (
            <span className={`text-[11px] font-medium ${dark ? 'text-white/65' : 'text-[#555550]'}`}>
              ★ {Number(product.ratingAvg).toFixed(1)}
            </span>
          )}
        </div>

        {/* Always-Visible, High-Contrast Buttons */}
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-3.5">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`flex h-10 items-center justify-center gap-1.5 px-3 text-xs font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 ${
              dark
                ? 'bg-white text-[#0a0a0a] hover:bg-[#e4e4df]'
                : 'bg-[#0a0a0a] text-white hover:bg-[#2b2b28]'
            }`}
          >
            <BagIcon />
            <span className="truncate">{product.inStock ? 'Add to Cart' : 'Sold Out'}</span>
          </button>

          <button
            type="button"
            onClick={openQuickView}
            aria-label={`View ${product.name}`}
            className={`flex h-10 items-center justify-center gap-1.5 border px-3 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
              dark
                ? 'border-white/40 bg-white/10 text-white hover:border-white hover:bg-white hover:text-[#0a0a0a]'
                : 'border-[#0a0a0a] bg-[#f4f4f2] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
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
