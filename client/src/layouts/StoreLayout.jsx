import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import QuickView from '../components/QuickView';
import Toast from '../components/Toast';
import ScrollScrubVideoBackdrop from '../components/ScrollScrubVideoBackdrop';
import { bootstrapAuth } from '../store/authSlice';
import { fetchCart } from '../store/cartSlice';
import { SiteProvider, useSiteContent } from '../lib/siteContent';
import { ThemeProvider, useTheme } from '../lib/theme';

function BrandIntroCurtain() {
  const [phase, setPhase] = useState(() => {
    try {
      return sessionStorage.getItem('al_intro_seen') ? 'done' : 'show';
    } catch {
      return 'done';
    }
  });

  useEffect(() => {
    if (phase !== 'show') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      return;
    }
    const t1 = setTimeout(() => setPhase('exit'), 900);
    const t2 = setTimeout(() => {
      setPhase('done');
      try {
        sessionStorage.setItem('al_intro_seen', '1');
      } catch {
        /* ignore */
      }
    }, 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0a] text-white ${
        phase === 'exit' ? 'curtain-exit' : ''
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full text-white/35">
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="0.75" strokeDasharray="160 18 40 12" />
        </svg>
        <img src="/logo.png" alt="" className="h-20 w-20 rounded-full object-contain invert" />
      </div>
      <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.46em] text-white/90">
        AROMA LANE
      </p>
    </div>
  );
}

function VelvetRouteTransition({ pathname }) {
  const firstRender = useRef(true);
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTransitionKey((k) => k + 1);
    const t = setTimeout(() => setTransitionKey(0), 750);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!transitionKey) return null;

  return (
    <div
      key={transitionKey}
      aria-hidden="true"
      className="velvet-route-curtain pointer-events-none fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#12100E]"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-2.5 w-2.5 rotate-45 border border-[#D4AF6A] bg-[#D4AF6A]/30" />
        <p className="font-display text-xl uppercase tracking-[0.42em] text-[#D4AF6A]">
          AROMA LANE
        </p>
      </div>
    </div>
  );
}

function StoreFrame() {
  const site = useSiteContent();
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`relative flex min-h-screen flex-col transition-colors duration-300 ${
        isDark ? 'bg-[#0B0A09] text-[#F2EDE4]' : 'bg-[#FAF6EF] text-[#181512]'
      }`}
    >
      <ScrollScrubVideoBackdrop isDark={isDark} />
      <BrandIntroCurtain />
      <VelvetRouteTransition pathname={pathname} />
      <Header announcement={site?.announcement || ''} />
      <main key={pathname} className="page-enter relative z-10 flex-1">
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <CartDrawer />
      <QuickView />
      <Toast />
    </div>
  );
}

export default function StoreLayout() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(bootstrapAuth());
    dispatch(fetchCart());
  }, [dispatch]);

  return (
    <ThemeProvider>
      <SiteProvider>
        <StoreFrame />
      </SiteProvider>
    </ThemeProvider>
  );
}
