import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import { resolveProductImage } from '../lib/media';
import { applyCoupon, fetchCart, setSamples } from '../store/cartSlice';
import { showToast } from '../store/uiSlice';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, EmptyState, Input } from '../components/ui';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const cart = useSelector((s) => s.cart);

  const [contact, setContact] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [addressId, setAddressId] = useState('');
  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [coupon, setCoupon] = useState(cart.couponCode || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (!user) return;
    setContact((prev) => ({
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || '',
    }));
    const def = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
    if (def?._id && !addressId) setAddressId(def._id);
  }, [user, addressId]);

  if (!cart.items.length) {
    return (
      <div className="container-pad py-20">
        <Seo title="Checkout" />
        <EmptyState title="Your bag is empty">
          <Link to="/collections/bestsellers">
            <Button variant="outline">Explore Fragrances</Button>
          </Link>
        </EmptyState>
      </div>
    );
  }

  const selectedSampleIds = (cart.samples || []).map((s) => s.productId);

  async function toggleSample(sampleId) {
    const exists = selectedSampleIds.includes(sampleId);
    const max = cart.sampleAllowance || 2;
    let next;
    if (exists) next = selectedSampleIds.filter((id) => id !== sampleId);
    else if (selectedSampleIds.length >= max) {
      dispatch(showToast(`Select up to ${max} samples`));
      return;
    } else {
      next = [...selectedSampleIds, sampleId];
    }
    await dispatch(setSamples(next));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim()) {
      return setError('Please complete your contact details.');
    }
    if (!addressId) {
      if (!address.line1.trim() || !address.city.trim() || !address.state.trim()) {
        return setError('Please complete your shipping address.');
      }
      if (!/^\d{6}$/.test(address.pincode.trim())) {
        return setError('Please enter a valid 6-digit pincode.');
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        contact,
        paymentMethod,
        ...(addressId ? { addressId } : { address: { ...address, name: address.name || contact.name, phone: address.phone || contact.phone } }),
      };
      const { data } = await api.post('/checkout', payload);
      await dispatch(fetchCart());
      dispatch(showToast('Order confirmed'));
      navigate(`/order/${data.order.orderNumber}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place order. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white pb-20">
      <Seo title="Checkout" />

      <section className="border-b border-white/10 bg-[#0a0a0a] py-12 text-white">
        <div className="container-pad">
          <p className="eyebrow-label text-white/55">
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>Secure Dispatch</span>
          </p>
          <h1 className="mt-3 font-display text-5xl font-normal">Checkout</h1>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="container-pad grid gap-10 pt-12 lg:grid-cols-[1.35fr_0.85fr] lg:gap-14">
        <div className="space-y-10">
          {/* Contact */}
          <section className="border border-[#e3e3de] bg-white p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-[#ecece7] pb-4">
              <h2 className="font-display text-3xl text-[#0a0a0a]">01 · Contact Details</h2>
              {!user && (
                <Link to="/account/login?next=/checkout" className="ink-link text-[10px] uppercase tracking-[0.2em] text-[#666661]">
                  Sign in
                </Link>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input required placeholder="Full name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
              </div>
              <Input required type="email" placeholder="Email address" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              <Input required placeholder="Phone number" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            </div>
          </section>

          {/* Address */}
          <section className="border border-[#e3e3de] bg-white p-6 sm:p-8">
            <h2 className="mb-5 border-b border-[#ecece7] pb-4 font-display text-3xl text-[#0a0a0a]">
              02 · Shipping Address
            </h2>

            {user?.addresses?.length > 0 && (
              <div className="mb-6 space-y-2.5">
                {user.addresses.map((a) => {
                  const selected = addressId === a._id;
                  return (
                    <button
                      key={a._id}
                      type="button"
                      onClick={() => setAddressId(a._id)}
                      className={`w-full border p-4 text-left text-sm transition ${
                        selected ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white' : 'border-[#d6d6d0] bg-white hover:border-[#0a0a0a]'
                      }`}
                    >
                      <p className="text-[10px] uppercase tracking-[0.2em] opacity-70">{a.label}</p>
                      <p className="mt-1 font-medium">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                      <p className="opacity-75">{a.city}, {a.state} — {a.pincode}</p>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setAddressId('')}
                  className="ink-link text-[10px] uppercase tracking-[0.2em] text-[#666661] hover:text-[#0a0a0a]"
                >
                  + Ship to a different address
                </button>
              </div>
            )}

            {!addressId && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input required placeholder="Street address / Flat / Building" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <Input placeholder="Landmark / Apartment (optional)" value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
                </div>
                <Input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                <Input required placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                <Input required placeholder="6-digit Pincode" maxLength={6} value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })} />
                <Input placeholder="Recipient Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
              </div>
            )}
          </section>

          {/* Complimentary Samples */}
          {cart.samplesEligible && cart.availableSamples?.length > 0 && (
            <section className="border border-[#0a0a0a] bg-[#f7f7f5] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-3xl text-[#0a0a0a]">Complimentary Samples</h2>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#666661]">
                  {selectedSampleIds.length} / {cart.sampleAllowance} selected
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {cart.availableSamples.map((s) => {
                  const picked = selectedSampleIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSample(s.id)}
                      className={`flex items-center gap-3 border p-2.5 text-left transition ${
                        picked ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white' : 'border-[#d6d6d0] bg-white hover:border-[#0a0a0a]'
                      }`}
                    >
                      {s.image && <img src={resolveProductImage(s.slug, s.image)} alt="" className="h-12 w-10 object-cover" />}
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">{s.name}</span>
                      <span className="text-xs">{picked ? '✓' : '+'}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Payment */}
          <section className="border border-[#e3e3de] bg-white p-6 sm:p-8">
            <h2 className="mb-5 border-b border-[#ecece7] pb-4 font-display text-3xl text-[#0a0a0a]">
              03 · Payment Method
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('online')}
                className={`border p-5 text-left transition ${
                  paymentMethod === 'online'
                    ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                    : 'border-[#d6d6d0] bg-white hover:border-[#0a0a0a]'
                }`}
              >
                <p className="text-[10px] uppercase tracking-[0.22em] opacity-75">Prepaid</p>
                <p className="mt-1 font-display text-2xl">UPI / Card / Netbanking</p>
                <p className="mt-1 text-xs opacity-70">Instant confirmation & priority dispatch</p>
              </button>

              {cart.summary?.codEnabled !== false && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`border p-5 text-left transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#d6d6d0] bg-white hover:border-[#0a0a0a]'
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-[0.22em] opacity-75">Partial COD</p>
                  <p className="mt-1 font-display text-2xl">Cash on Delivery</p>
                  <p className="mt-1 text-xs opacity-70">
                    {cart.summary?.codAdvance > 0
                      ? `${inr(cart.summary.codAdvance)} advance · balance on delivery`
                      : 'Pay upon delivery'}
                  </p>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="h-fit border border-[#0a0a0a] bg-[#f7f7f5] p-6 lg:sticky lg:top-24 sm:p-8">
          <h2 className="font-display text-3xl text-[#0a0a0a]">Order Summary</h2>
          <ul className="mt-5 divide-y divide-[#dcdcd6] border-y border-[#dcdcd6]">
            {cart.items.map((item) => (
              <li key={item.sku} className="flex items-center gap-3 py-3.5 text-sm">
                <img src={resolveProductImage(item.slug, item.image)} alt="" className="h-14 w-12 shrink-0 bg-white object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[#0a0a0a]">{item.name}</p>
                  <p className="text-xs text-[#666661]">{item.sizeLabel} × {item.qty}</p>
                </div>
                <span className="shrink-0 tabular-nums">{inr(item.lineTotal)}</span>
              </li>
            ))}
            {(cart.samples || []).map((s) => (
              <li key={s.sku} className="flex items-center justify-between py-2.5 text-xs text-[#666661]">
                <span>{s.name} (sample)</span>
                <span>Complimentary</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex gap-2">
            <Input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              placeholder="Coupon code"
            />
            <Button type="button" variant="outline" onClick={() => dispatch(applyCoupon(coupon))}>
              Apply
            </Button>
          </div>
          {cart.couponMessage && (
            <p className="mt-2 text-xs text-[#0a0a0a]">{cart.couponMessage}</p>
          )}

          <div className="mt-6 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#555550]">
              <span>Subtotal</span>
              <span className="tabular-nums">{inr(cart.summary.subtotal)}</span>
            </div>
            {cart.summary.discount > 0 && (
              <div className="flex justify-between text-[#0a0a0a]">
                <span>Discount</span>
                <span className="tabular-nums">−{inr(cart.summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#555550]">
              <span>Shipping</span>
              <span className="tabular-nums">{cart.summary.shipping === 0 ? 'Free' : inr(cart.summary.shipping)}</span>
            </div>
            <div className="flex justify-between text-[#555550]">
              <span>Tax</span>
              <span className="tabular-nums">{inr(cart.summary.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-[#0a0a0a] pt-4 text-base font-medium text-[#0a0a0a]">
              <span className="uppercase tracking-[0.16em] text-xs">Total</span>
              <span className="font-display text-2xl tabular-nums">{inr(cart.summary.total)}</span>
            </div>
          </div>

          {error && <p className="mt-4 text-xs text-rose-800">{error}</p>}

          <Button type="submit" className="mt-6 w-full py-4" disabled={submitting}>
            {submitting ? 'Confirming Order…' : `Place Order · ${inr(cart.summary.total)}`}
          </Button>
          <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-[#8f8f89]">
            Sealed · Insured · Verified
          </p>
        </aside>
      </form>
    </div>
  );
}
