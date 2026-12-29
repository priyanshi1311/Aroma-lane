import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { openCart, setQuickView, showToast } from '../store/uiSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { Badge } from './ui';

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
          ? 'border border-white/12 bg-[#111110] text-white hover:border-white/40'
          : 'border border-[#e3e3de] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
      }`}
    >
      {/* Image Frame */}
      <div className={`relative overflow-hidden ${dark ? 'bg-[#1a1a18]' : 'bg-[#f4f4f2]'}`}>
        <Link to={`/products/${product.slug}`} className="relative block aspect-[3/4] overflow-hidden">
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

          {/* Top badges */}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {product.discountPercent > 0 && (
              <Badge tone={dark ? 'light' : 'dark'}>−{product.discountPercent}%</Badge>
            )}
            {product.newArrival && <Badge tone="soft">New</Badge>}
            {product.bestseller && <Badge tone={dark ? 'soft' : 'dark'}>Bestseller</Badge>}
            {!product.inStock && <Badge tone="danger">Sold out</Badge>}
          </div>
        </Link>

        {/* Compact Rectangular Hover/Focus Action Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 grid translate-y-3 grid-cols-[1fr_auto] gap-1.5 opacity-0 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={quickAdd}
            disabled={!product.inStock}
            className={`h-9 border px-3 text-[9px] font-medium uppercase tracking-[0.18em] transition disabled:cursor-not-allowed disabled:opacity-45 ${
              dark
                ? 'border-white bg-white text-[#0a0a0a] hover:bg-[#e5e5e0]'
                : 'border-[#0a0a0a] bg-[#0a0a0a] text-white hover:bg-[#232321]'
            }`}
          >
            {product.inStock ? 'Add to Cart' : 'Sold Out'}
          </button>

          <button
            type="button"
            onClick={openQuickView}
            className={`h-9 border px-3.5 text-[9px] font-medium uppercase tracking-[0.18em] transition ${
              dark
                ? 'border-white/40 bg-black/80 text-white hover:border-white hover:bg-white hover:text-[#0a0a0a]'
                : 'border-[#0a0a0a] bg-white/95 text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
            }`}
          >
            View
          </button>
        </div>
      </div>

      {/* Minimal Product Info Only */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`truncate text-[9px] font-medium uppercase tracking-[0.24em] ${
              dark ? 'text-white/55' : 'text-[#666661]'
            }`}
          >
            {product.brand?.name || 'AROMA LANE'}
          </p>
          {product.concentration && (
            <span
              className={`shrink-0 text-[9px] uppercase tracking-[0.18em] ${
                dark ? 'text-white/45' : 'text-[#8f8f89]'
              }`}
            >
              {product.concentration}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className={`mt-2 font-display text-xl leading-tight transition-opacity duration-300 group-hover:opacity-75 sm:text-[1.45rem] ${
            dark ? 'text-white' : 'text-[#0a0a0a]'
          }`}
        >
          {product.name}
        </Link>

        <div
          className={`mt-auto flex items-baseline justify-between gap-2 border-t pt-3 mt-4 ${
            dark ? 'border-white/10' : 'border-[#ecece7]'
          }`}
        >
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-semibold tabular-nums ${dark ? 'text-white' : 'text-[#0a0a0a]'}`}>
              {inr(product.fromPrice)}
            </span>
            {product.fromMrp > product.fromPrice && (
              <span className={`text-[11px] tabular-nums line-through ${dark ? 'text-white/40' : 'text-[#8f8f89]'}`}>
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
      </div>
    </article>
  );
}
