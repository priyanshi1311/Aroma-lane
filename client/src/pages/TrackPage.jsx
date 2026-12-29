import { useState } from 'react';
import api from '../lib/api';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, Input } from '../components/ui';

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.get('/track', { params: { orderNumber, phone } });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.error || 'Order not found');
    }
  }

  return (
    <div className="container-pad max-w-xl py-16 md:py-24">
      <Seo title="Track Order" />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Dispatch Status</span>
      </p>
      <h1 className="mt-4 font-display text-5xl font-normal text-[#0a0a0a]">Track Order</h1>

      <form onSubmit={submit} className="mt-8 space-y-4 border border-[#e3e3de] bg-[#f7f7f5] p-7">
        <Input required placeholder="Order number (e.g. AL-2026...)" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
        <Input required placeholder="Phone number used at checkout" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit" className="w-full">Track Shipment →</Button>
      </form>

      {error && <p className="mt-4 text-xs text-rose-800">{error}</p>}

      {result && (
        <div className="fade-up mt-8 border border-[#0a0a0a] bg-white p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e3de] pb-4">
            <p className="font-mono text-sm font-medium">{result.orderNumber}</p>
            <span className="bg-[#0a0a0a] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white">
              {result.status}
            </span>
          </div>
          {result.trackingNumber && (
            <p className="mt-3 text-xs text-[#666661]">
              {result.carrier}: <strong className="text-[#0a0a0a]">{result.trackingNumber}</strong>
            </p>
          )}
          <ol className="mt-6 space-y-4 border-l border-[#0a0a0a] pl-5 text-sm">
            {result.timeline.map((t, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rotate-45 bg-[#0a0a0a]" />
                <p className="font-medium capitalize text-[#0a0a0a]">{t.status}</p>
                <p className="text-xs text-[#666661]">
                  {t.note ? `${t.note} · ` : ''}{new Date(t.at).toLocaleString()}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
