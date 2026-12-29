import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useSiteContent } from '../lib/siteContent';
import { BrandDivider, BrandDiamond } from './BrandMark';

export default function Footer() {
  const site = useSiteContent();
  const [links, setLinks] = useState([]);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/menus').then((r) => setLinks(r.data.footer || [])).catch(() => {});
  }, []);

  async function subscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await api.post('/newsletter', { email });
      setMsg('Subscribed. Welcome to the lane.');
      setEmail('');
    } catch {
      setMsg('Could not subscribe right now.');
    }
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/15 bg-[#0a0a0a] text-white">
      <div className="container-pad relative z-10 grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr] md:py-24">
        <div>
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 shrink-0">
              <img
                src="/logo.png"
                alt="AROMA LANE"
                className="h-full w-full rounded-full object-contain invert"
              />
            </div>
            <div>
              <h3 className="text-lg font-medium uppercase tracking-[0.34em] text-white">
                {site?.storeName || 'AROMA LANE'}
              </h3>
              {(site?.arabicLine || 'عطور فاخرة') && (
                <p className="mt-0.5">
                  <span className="font-arabic inline-block text-lg text-white/60" dir="rtl" lang="ar">
                    {site?.arabicLine || 'عطور فاخرة'}
                  </span>
                </p>
              )}
            </div>
          </div>

          <BrandDivider tone="light" className="my-6" />

          <p className="max-w-sm text-sm leading-relaxed text-white/60">
            {site?.footerBlurb ||
              'Architectural fragrances, honest decants, and gift-ready discovery sets — composed in monochrome clarity.'}
          </p>

          <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.28em] text-white/50">
            Private Dispatches
          </p>
          <form onSubmit={subscribe} className="mt-3 flex max-w-md border-b border-white/30 pb-2 focus-within:border-white">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 pl-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white transition hover:opacity-65"
            >
              Join →
            </button>
          </form>
          {msg && (
            <p className="mt-2.5 flex items-center gap-2 text-xs text-white/75">
              <BrandDiamond className="h-1.5 w-1.5" /> {msg}
            </p>
          )}
        </div>

        <div>
          <h4 className="mb-6 text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
            Index
          </h4>
          <div className="grid gap-3 text-sm text-white/70">
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                className="ink-link w-fit transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-6 text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
            Atelier Desk
          </h4>
          <p className="text-sm text-white/75">{site?.supportEmail || 'hello@aromalane.com'}</p>
          <p className="mt-2 text-sm text-white/60">{site?.supportPhone || '+91 98765 43210'}</p>

          <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.2em]">
            <Link to="/track" className="block text-white transition hover:opacity-65">
              Track Order →
            </Link>
            <Link to="/contact" className="block text-white/60 transition hover:text-white">
              Concierge →
            </Link>
          </div>
        </div>
      </div>

      {/* Giant architectural watermark wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden border-t border-white/10 px-4 pt-4 text-center"
      >
        <p className="whitespace-nowrap font-display text-[clamp(3.2rem,13vw,12rem)] leading-[0.82] tracking-[0.14em] text-white/[0.045]">
          AROMA LANE
        </p>
      </div>

      <div className="container-pad flex flex-col items-center justify-between gap-2 py-5 text-[10px] uppercase tracking-[0.24em] text-white/35 sm:flex-row">
        <span>© {new Date().getFullYear()} {site?.storeName || 'AROMA LANE'}</span>
        <span className="flex items-center gap-2">
          <BrandDiamond className="h-1.5 w-1.5" />
          All Rights Reserved
        </span>
      </div>
    </footer>
  );
}
