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
          ? 'border border-white/10 bg-[#111110] text-white hover:border-white/35'
          : 'border border-[#e7e7e2] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]/40 hover:shadow-[0_14px_34px_rgba(0,0,0,0.06)]'
      }`}
    >
      {/* Image Frame */}
      <div className={`relative overflow-hidden ${dark ? 'bg-[#1a1a18]' : 'bg-[#f6f6f4]'}`}>
        <Link to={`/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden">
          {primary ? (
            <img
              src={primary}
              alt={product.name}
              className="h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.05]"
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

          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1 sm:left-3 sm:top-3">
            {product.discountPercent > 0 && (
              <Badge tone={dark ? 'light' : 'dark'}>−{product.discountPercent}%</Badge>
            )}
            {product.newArrival && <Badge tone="soft">New</Badge>}
            {product.bestseller && <Badge tone={dark ? 'soft' : 'dark'}>Bestseller</Badge>}
            {!product.inStock && <Badge tone="danger">Sold out</Badge>}
          </div>
        </Link>

        {/* Subtle Top-Right Quick View Eye */}
        <button
          type="button"
          onClick={openQuickView}
          aria-label={`Quick view ${product.name}`}
          title="Quick View"
          className={`absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 sm:right-3 sm:top-3 ${
            dark
              ? 'border-white/25 bg-black/50 text-white hover:bg-white hover:text-[#0a0a0a]'
              : 'border-[#0a0a0a]/15 bg-white/85 text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
          }`}
        >
          <EyeIcon />
        </button>
      </div>

      {/* Minimal Editorial Card Footer */}
      <div className="flex flex-1 flex-col p-3.5 text-center sm:p-5">
        <p
          className={`truncate text-[9px] font-medium uppercase tracking-[0.22em] ${
            dark ? 'text-white/50' : 'text-[#666661]'
          }`}
        >
          {product.brand?.name || 'AROMA LANE'}
          {product.concentration ? ` · ${product.concentration}` : ''}
        </p>

        <Link
          to={`/products/${product.slug}`}
          className={`mt-1.5 line-clamp-1 font-display text-lg leading-snug transition-opacity duration-300 group-hover:opacity-75 sm:text-[1.4rem] ${
            dark ? 'text-white' : 'text-[#0a0a0a]'
          }`}
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline justify-center gap-2">
          <span className={`text-sm font-semibold tabular-nums ${dark ? 'text-white' : 'text-[#0a0a0a]'}`}>
            {inr(product.fromPrice)}
          </span>
          {product.fromMrp > product.fromPrice && (
            <span className={`text-xs tabular-nums line-through ${dark ? 'text-white/40' : 'text-[#8f8f89]'}`}>
              {inr(product.fromMrp)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3.5">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`btn-ink mx-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border px-4 text-[11px] font-medium tracking-wide transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
              dark
                ? 'btn-ink-dark border-white/30 bg-transparent text-white hover:border-white hover:text-white'
                : 'btn-ink-dark border-[#0a0a0a]/25 bg-transparent text-[#0a0a0a] hover:border-[#0a0a0a] hover:text-white'
            }`}
          >
            <BagIcon />
            <span>{product.inStock ? 'Add to Cart' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
