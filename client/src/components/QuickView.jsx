import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setQuickView, openCart, showToast } from '../store/uiSlice';
import { addToCart } from '../store/cartSlice';
import { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import { Button, Badge } from './ui';

export default function QuickView() {
  const product = useSelector((s) => s.ui.quickView);
  const dispatch = useDispatch();
  if (!product) return null;

  const close = () => dispatch(setQuickView(null));
  const images = resolveProductImages(product);

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="modal-enter relative grid w-full max-w-3xl overflow-hidden border border-[#0a0a0a]/15 bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-[#0a0a0a]/15 bg-white/90 text-xs text-[#0a0a0a] transition hover:bg-[#0a0a0a] hover:text-white"
        >
          ✕
        </button>

        <div className="relative aspect-[4/5] bg-[#f4f4f2] md:aspect-auto">
          {images[0]?.url ? (
            <img
              src={images[0].url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.24em] text-[#666661]">
              No Image
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.discountPercent > 0 && <Badge>{product.discountPercent}% off</Badge>}
            {!product.inStock && <Badge tone="danger">Sold out</Badge>}
          </div>
        </div>

        <div className="flex flex-col justify-between p-7 md:p-9">
          <div>
            <p className="eyebrow-label text-[#666661]">{product.brand?.name || 'AROMA LANE'}</p>
            <h3 className="mt-3 font-display text-4xl leading-tight text-[#0a0a0a]">
              {product.name}
            </h3>
            <div className="mt-4 flex items-baseline gap-3 border-y border-[#e3e3de] py-3.5">
              <span className="text-xl font-medium tabular-nums text-[#0a0a0a]">
                {inr(product.fromPrice)}
              </span>
              {product.fromMrp > product.fromPrice && (
                <span className="text-sm tabular-nums text-[#8f8f89] line-through">
                  {inr(product.fromMrp)}
                </span>
              )}
              {product.ratingCount > 0 && (
                <span className="ml-auto text-xs text-[#666661]">
                  ★ {Number(product.ratingAvg).toFixed(1)} ({product.ratingCount})
                </span>
              )}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="border border-[#e3e3de] p-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#666661]">Family</p>
                <p className="mt-1 font-medium text-[#0a0a0a]">{product.fragranceFamily || 'Signature'}</p>
              </div>
              <div className="border border-[#e3e3de] p-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#666661]">Strength</p>
                <p className="mt-1 font-medium text-[#0a0a0a]">{product.concentration || 'EDP'}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
            <Button
              className="flex-1"
              disabled={!product.inStock}
              onClick={async () => {
                try {
                  await dispatch(
                    addToCart({ productId: product.id, sku: product.defaultSku, qty: 1 })
                  ).unwrap();
                  close();
                  dispatch(openCart());
                  dispatch(showToast('Added to bag'));
                } catch (e) {
                  dispatch(showToast(e.message || 'Could not add'));
                }
              }}
            >
              {product.inStock ? 'Add to bag' : 'Sold out'}
            </Button>
            <Link to={`/products/${product.slug}`} onClick={close} className="flex-1">
              <Button variant="outline" className="w-full">
                Full details
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
