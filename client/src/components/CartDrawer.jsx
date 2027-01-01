import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { closeCart } from '../store/uiSlice';
import { updateCartItem } from '../store/cartSlice';
import { inr } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { Button } from './ui';
import { BrandDiamond } from './BrandMark';
import { useTheme } from '../lib/theme';

export default function CartDrawer() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const dispatch = useDispatch();
  const { cartOpen } = useSelector((s) => s.ui);
  const cart = useSelector((s) => s.cart);
  if (!cartOpen) return null;

  const freeShip = cart.freeShippingThreshold || 999;
  const subtotal = cart.summary?.subtotal || 0;
  const remaining = Math.max(0, freeShip - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShip) * 100));

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]"
      onClick={() => dispatch(closeCart())}
    >
      <aside
        className="drawer-enter ml-auto flex h-full w-full max-w-md flex-col border-l border-[#0a0a0a]/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e3e3de] px-6 py-5">
          <div className="flex items-center gap-3">
            <h3 className="font-display text-3xl text-[#0a0a0a]">Your Bag</h3>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0a0a0a] px-1.5 text-[10px] font-medium text-white">
              {cart.items.reduce((s, i) => s + i.qty, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => dispatch(closeCart())}
            className="text-[11px] uppercase tracking-[0.2em] text-[#666661] transition hover:text-[#0a0a0a]"
          >
            Close ✕
          </button>
        </div>

        <div className="border-b border-[#e3e3de] bg-[#f7f7f5] px-6 py-3.5">
          <p className="text-[11px] tracking-wide text-[#0a0a0a]">
            {remaining > 0 ? (
              <>Add <strong>{inr(remaining)}</strong> more for complimentary shipping</>
            ) : (
              <span className="inline-flex items-center gap-2 font-medium">
                <BrandDiamond className="h-2 w-2" /> Complimentary shipping unlocked
              </span>
            )}
          </p>
          <div className="mt-2.5 h-[2px] w-full bg-[#dcdcd6]">
            <div
              className="h-full bg-[#0a0a0a] transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <BrandDiamond className="mb-4 h-3 w-3 text-[#0a0a0a]/30" />
              <p className="font-display text-2xl text-[#0a0a0a]">Your bag is empty</p>
              <p className="mt-2 text-xs text-[#666661]">Explore signatures, decants & gift edits.</p>
              <Link to="/collections/bestsellers" onClick={() => dispatch(closeCart())} className="mt-6">
                <Button variant="outline">Explore collection</Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#ecece7]">
              {cart.items.map((item) => (
                <li key={item.sku} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    to={`/products/${item.slug}`}
                    onClick={() => dispatch(closeCart())}
                    className="h-24 w-20 shrink-0 overflow-hidden bg-[#f4f4f2]"
                  >
                    <img src={resolveProductImage(item.slug, item.image)} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-[0.22em] text-[#666661]">{item.brand}</p>
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={() => dispatch(closeCart())}
                          className="mt-0.5 block truncate font-display text-lg leading-tight text-[#0a0a0a] hover:opacity-70"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#666661]">{item.sizeLabel}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: 0 }))}
                        className="text-xs text-[#8f8f89] transition hover:text-[#0a0a0a]"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#d6d6d0]">
                        <button
                          type="button"
                          className="h-7 w-7 text-sm transition hover:bg-[#0a0a0a] hover:text-white"
                          onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty - 1 }))}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-xs tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          className="h-7 w-7 text-sm transition hover:bg-[#0a0a0a] hover:text-white"
                          onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty + 1 }))}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-medium tabular-nums">{inr(item.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className={`border-t px-6 py-5 ${
            isDark
              ? 'border-[#E0BC80]/25 bg-[#161310] text-[#F5EFE6]'
              : 'border-[#e3e3de] bg-[#fafaf8] text-[#171310]'
          }`}
        >
          <div className="mb-4 flex items-baseline justify-between">
            <span className={`text-[11px] uppercase tracking-[0.2em] ${isDark ? 'text-[#BDB3A6]' : 'text-[#665D54]'}`}>
              Subtotal
            </span>
            <span className={`font-display text-2xl tabular-nums ${isDark ? 'text-[#FFFFFF]' : 'text-[#171310]'}`}>
              {inr(subtotal)}
            </span>
          </div>
          <div className="grid gap-2.5">
            <Link to="/checkout" onClick={() => dispatch(closeCart())}>
              <Button className="w-full" disabled={!cart.items.length}>
                Proceed to Checkout
              </Button>
            </Link>
            <Link to="/cart" onClick={() => dispatch(closeCart())}>
              <Button variant="outline" className="w-full">
                View Full Bag
              </Button>
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
