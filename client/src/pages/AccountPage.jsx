import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import { logout, setUser } from '../store/authSlice';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, EmptyState, Input, Spinner } from '../components/ui';
import ProductCard from '../components/ProductCard';

export default function AccountPage() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [address, setAddress] = useState({ label: 'Home', name: '', phone: '', line1: '', city: '', state: '', pincode: '', isDefault: true });

  useEffect(() => {
    if (!user) return;
    api.get('/orders').then((r) => setOrders(r.data.orders || [])).catch(() => {});
    api.get('/wishlist').then((r) => setWishlist(r.data.products || [])).catch(() => {});
  }, [user]);

  if (!user) return <Navigate to="/account/login" replace />;

  async function saveAddress(e) {
    e.preventDefault();
    const { data } = await api.post('/auth/addresses', address);
    dispatch(setUser(data.user));
    setAddress({ label: 'Home', name: '', phone: '', line1: '', city: '', state: '', pincode: '', isDefault: false });
    setTab('addresses');
  }

  return (
    <div className="container-pad py-14 md:py-20">
      <Seo title="Account" />
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0a0a0a] pb-6">
        <div>
          <p className="eyebrow-label text-[#666661]">
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>Member Profile</span>
          </p>
          <h1 className="mt-2 font-display text-5xl font-normal text-[#0a0a0a]">Hello, {user.name}</h1>
          <p className="mt-1 text-sm text-[#666661]">{user.email}</p>
        </div>
        <Button variant="outline" onClick={() => dispatch(logout())}>Sign Out</Button>
      </div>

      <div className="mt-8 flex gap-6 border-b border-[#e3e3de] text-[10px] font-medium uppercase tracking-[0.24em]">
        {['orders', 'wishlist', 'addresses'].map((t) => (
          <button
            key={t}
            type="button"
            className={`pb-3.5 transition ${tab === t ? 'border-b-2 border-[#0a0a0a] text-[#0a0a0a]' : 'text-[#666661] hover:text-[#0a0a0a]'}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="fade-up mt-8 space-y-3">
          {orders.length === 0 && <EmptyState title="No orders yet" />}
          {orders.map((o) => (
            <Link
              key={o._id}
              to={`/order/${o.orderNumber}`}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#e3e3de] bg-white p-5 transition hover:border-[#0a0a0a]"
            >
              <div>
                <p className="font-mono text-sm font-medium text-[#0a0a0a]">{o.orderNumber}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-[#666661]">
                  {o.status} · {new Date(o.createdAt).toLocaleDateString()}
                </p>
              </div>
              <p className="font-display text-2xl tabular-nums text-[#0a0a0a]">{inr(o.total)}</p>
            </Link>
          ))}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="fade-up mt-8">
          {wishlist.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
              {wishlist.map((p) => (
                <ProductCard key={p.id} product={p} compact />
              ))}
            </div>
          ) : (
            <EmptyState title="Your wishlist is empty" />
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="fade-up mt-8 grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            {user.addresses?.map((a) => (
              <div key={a._id} className="border border-[#e3e3de] bg-white p-5 text-sm">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666661]">
                  {a.label} {a.isDefault ? '· Default' : ''}
                </p>
                <p className="mt-2 font-medium text-[#0a0a0a]">{a.line1}</p>
                <p className="text-[#666661]">{a.city}, {a.state} {a.pincode}</p>
              </div>
            ))}
            {!user.addresses?.length && <p className="text-sm text-[#666661]">No saved addresses yet.</p>}
          </div>
          <form onSubmit={saveAddress} className="space-y-3 border border-[#e3e3de] bg-[#f7f7f5] p-6">
            <h3 className="font-display text-3xl text-[#0a0a0a]">Add Address</h3>
            {['name', 'phone', 'line1', 'city', 'state', 'pincode'].map((k) => (
              <Input
                key={k}
                required
                placeholder={k.charAt(0).toUpperCase() + k.slice(1)}
                value={address[k] || ''}
                onChange={(e) => setAddress({ ...address, [k]: e.target.value })}
              />
            ))}
            <Button type="submit">Save Address</Button>
          </form>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const user = useSelector((s) => s.auth.user);
  const [products, setProducts] = useState(null);

  useEffect(() => {
    if (user) api.get('/wishlist').then((r) => setProducts(r.data.products || [])).catch(() => setProducts([]));
  }, [user]);

  if (!user) return <Navigate to="/account/login?next=/account/wishlist" replace />;
  if (!products) return <Spinner label="Loading Wishlist" />;

  return (
    <div className="container-pad py-14 md:py-20">
      <Seo title="Wishlist" />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Saved Selection</span>
      </p>
      <h1 className="mt-3 font-display text-5xl font-normal text-[#0a0a0a]">Wishlist</h1>
      {products.length ? (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} compact />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState title="No saved compositions yet">
            <Link to="/collections/bestsellers">
              <Button variant="outline">Explore Fragrances</Button>
            </Link>
          </EmptyState>
        </div>
      )}
    </div>
  );
}
