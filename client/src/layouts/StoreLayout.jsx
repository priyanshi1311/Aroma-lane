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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#1B1412] text-[#FAF7F2] ${
        phase === 'exit' ? 'curtain-exit' : ''
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full text-[#C59B5F]/55">
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="0.75" strokeDasharray="160 18 40 12" />
        </svg>
        <img src="/logo.png" alt="" className="h-20 w-20 rounded-full object-contain invert" />
      </div>
      <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.46em] text-[#C59B5F]">
        AROMA LANE
      </p>
    </div>
  );
}

function AmbientAtelierBackdrop() {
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
      {/* Pointer-following warm champagne aura */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(640px circle at ${spot.x}% ${spot.y}%, rgba(197, 155, 95, 0.22), transparent 64%)`,
        }}
      />
      {/* Floating ambient champagne & velvet-burgundy silk orbs */}
      <div className="float-subtle absolute -right-24 top-20 h-[440px] w-[440px] rounded-full bg-[#C59B5F]/28 blur-3xl" />
      <div
        className="float-subtle absolute -left-24 bottom-20 h-[460px] w-[460px] rounded-full bg-[#6B2330]/16 blur-3xl"
        style={{ animationDelay: '2.2s' }}
      />
      <div
        className="float-subtle absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DFC7A7]/35 blur-3xl"
        style={{ animationDelay: '1.1s' }}
      />
      {/* Subtle rotating architectural gold filigree rings */}
      <div className="orbit-slow absolute -bottom-56 -right-56 h-[580px] w-[580px] rounded-full border border-dashed border-[#C59B5F]/30" />
      <div
        className="orbit-slow absolute -left-48 -top-48 h-[460px] w-[460px] rounded-full border border-dashed border-[#C59B5F]/22"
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
      className="velvet-route-curtain pointer-events-none fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_rgba(107,35,48,0.42),_#1B1412_70%)]"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-2.5 w-2.5 rotate-45 border border-[#C59B5F] bg-[#C59B5F]/30" />
        <p className="font-display text-xl uppercase tracking-[0.42em] text-[#C59B5F]">
          AROMA LANE
        </p>
      </div>
    </div>
  );
}

function StoreFrame() {
  const site = useSiteContent();
  const { pathname } = useLocation();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAF7F2] text-[#1B1412]">
      <AmbientAtelierBackdrop />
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
    <SiteProvider>
      <StoreFrame />
    </SiteProvider>
  );
}
