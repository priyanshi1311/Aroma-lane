import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { applyCoupon, updateCartItem } from '../store/cartSlice';
import { inr } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, EmptyState, Input } from '../components/ui';

export default function CartPage() {
  const cart = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const [code, setCode] = useState(cart.couponCode || '');

  if (!cart.items.length) {
    return (
      <div className="container-pad py-24">
        <Seo title="Your Bag" />
        <EmptyState title="Your bag is empty">
          <Link to="/collections/bestsellers">
            <Button variant="outline">Continue Shopping →</Button>
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container-pad py-14 md:py-20">
      <Seo title="Your Bag" />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Selection</span>
      </p>
      <h1 className="mt-3 font-display text-5xl font-normal text-[#0a0a0a]">Your Bag</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.8fr] lg:gap-14">
        <ul className="divide-y divide-[#e3e3de] border-y border-[#e3e3de]">
          {cart.items.map((item) => (
            <li key={item.sku} className="flex gap-5 py-6">
              <Link to={`/products/${item.slug}`} className="h-32 w-24 shrink-0 overflow-hidden bg-[#f4f4f2]">
                <img src={resolveProductImage(item.slug, item.image)} alt={item.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#666661]">{item.brand}</p>
                    <Link to={`/products/${item.slug}`} className="mt-1 block font-display text-2xl text-[#0a0a0a] hover:opacity-70">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#666661]">{item.sizeLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: 0 }))}
                    className="text-[10px] uppercase tracking-[0.18em] text-[#666661] transition hover:text-[#0a0a0a]"
                  >
                    Remove ✕
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <div className="inline-flex items-center border border-[#d6d6d0]">
                    <button
                      type="button"
                      className="h-8 w-8 transition hover:bg-[#0a0a0a] hover:text-white"
                      onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty - 1 }))}
                    >
                      −
                    </button>
                    <span className="min-w-9 text-center text-xs tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      className="h-8 w-8 transition hover:bg-[#0a0a0a] hover:text-white"
                      onClick={() => dispatch(updateCartItem({ sku: item.sku, qty: item.qty + 1 }))}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-base font-medium tabular-nums text-[#0a0a0a]">{inr(item.lineTotal)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-[#0a0a0a] bg-[#f7f7f5] p-7 lg:sticky lg:top-24">
          <h2 className="font-display text-3xl text-[#0a0a0a]">Summary</h2>
          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#555550]">
              <span>Subtotal</span>
              <span className="tabular-nums">{inr(cart.summary.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#555550]">
              <span>Discount</span>
              <span className="tabular-nums">−{inr(cart.summary.discount)}</span>
            </div>
            <div className="flex justify-between text-[#555550]">
              <span>Shipping</span>
              <span className="tabular-nums">{cart.summary.shipping === 0 ? 'Free' : inr(cart.summary.shipping)}</span>
            </div>
            <div className="flex justify-between text-[#555550]">
              <span>Tax</span>
              <span className="tabular-nums">{inr(cart.summary.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-[#0a0a0a] pt-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.2em]">Total</span>
              <span className="font-display text-2xl tabular-nums">{inr(cart.summary.total)}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Input className="min-w-0 flex-1" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" />
            <Button variant="outline" className="shrink-0" onClick={() => dispatch(applyCoupon(code))}>Apply</Button>
          </div>
          {cart.couponMessage && <p className="mt-2 text-xs text-[#0a0a0a]">{cart.couponMessage}</p>}

          <Link to="/checkout" className="mt-6 block">
            <Button className="w-full py-3.5">Proceed to Checkout →</Button>
          </Link>
        </aside>
      </div>
    </div>
  );
}
