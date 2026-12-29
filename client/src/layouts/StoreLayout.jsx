import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import QuickView from '../components/QuickView';
import Toast from '../components/Toast';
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

function AmbientAtelierBackdrop({ isDark }) {
  const [spot, setSpot] = useState({ x: 50, y: 30 });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setSpot({
          x: (e.clientX / Math.max(1, window.innerWidth)) * 100,
          y: (e.clientY / Math.max(1, window.innerHeight)) * 100,
        });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Pointer-following subtle ink/silver aura */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? `radial-gradient(640px circle at ${spot.x}% ${spot.y}%, rgba(255, 255, 255, 0.08), transparent 64%)`
            : `radial-gradient(640px circle at ${spot.x}% ${spot.y}%, rgba(10, 10, 10, 0.06), transparent 64%)`,
        }}
      />
      {/* Floating ambient monochrome mist orbs */}
      <div
        className={`float-subtle absolute -right-24 top-20 h-[440px] w-[440px] rounded-full blur-3xl ${
          isDark ? 'bg-white/[0.05]' : 'bg-black/[0.045]'
        }`}
      />
      <div
        className={`float-subtle absolute -left-24 bottom-20 h-[460px] w-[460px] rounded-full blur-3xl ${
          isDark ? 'bg-white/[0.04]' : 'bg-black/[0.035]'
        }`}
        style={{ animationDelay: '2.2s' }}
      />
      <div
        className={`float-subtle absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${
          isDark ? 'bg-white/[0.03]' : 'bg-neutral-400/15'
        }`}
        style={{ animationDelay: '1.1s' }}
      />
      {/* Subtle rotating architectural filigree rings */}
      <div
        className={`orbit-slow absolute -bottom-56 -right-56 h-[580px] w-[580px] rounded-full border border-dashed ${
          isDark ? 'border-white/15' : 'border-[#0a0a0a]/12'
        }`}
      />
      <div
        className={`orbit-slow absolute -left-48 -top-48 h-[460px] w-[460px] rounded-full border border-dashed ${
          isDark ? 'border-white/10' : 'border-[#0a0a0a]/10'
        }`}
        style={{ animationDirection: 'reverse' }}
      />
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
      className="velvet-route-curtain pointer-events-none fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#0a0a0a]"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-2.5 w-2.5 rotate-45 border border-white/70 bg-white/20" />
        <p className="font-display text-xl uppercase tracking-[0.42em] text-white">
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
        isDark ? 'bg-[#0a0a0a] text-white' : 'bg-white text-[#0a0a0a]'
      }`}
    >
      <AmbientAtelierBackdrop isDark={isDark} />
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
