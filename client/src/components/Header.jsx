import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../lib/api';
import { useSiteContent } from '../lib/siteContent';
import { useTheme } from '../lib/theme';
import { openCart, toggleMobileNav, closeMobileNav } from '../store/uiSlice';
import { BrandDiamond } from './BrandMark';

function IconSun() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" strokeLinecap="round" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" strokeLinejoin="round" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="11" cy="11" r="6.25" />
      <path d="M16.2 16.2 20.5 20.5" strokeLinecap="round" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.2c1.4-2.6 3.7-3.9 6.5-3.9s5.1 1.3 6.5 3.9" strokeLinecap="round" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M12 19.2s-6.2-3.9-6.2-8.1A3.5 3.5 0 0 1 12 8.2a3.5 3.5 0 0 1 6.2 2.9c0 4.2-6.2 8.1-6.2 8.1Z" strokeLinejoin="round" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M6.5 8.5h11l-.7 11H7.2l-.7-11Z" strokeLinejoin="round" />
      <path d="M9 8.5V7.2A3 3 0 0 1 12 4.2a3 3 0 0 1 3 3v1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconChevron() {
  return (
    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header({ announcement }) {
  const site = useSiteContent();
  const { theme, toggleTheme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const shopName = site?.storeName || 'AROMA LANE';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cart = useSelector((s) => s.cart);
  const { mobileNavOpen } = useSelector((s) => s.ui);
  const [menus, setMenus] = useState([]);
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  const headerRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    api.get('/menus').then((r) => setMenus(r.data.header || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setScrolled((prev) => (prev ? y > 24 : y > 80));
        setScrollProgress(Math.min(100, Math.max(0, (y / max) * 100)));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    if (scrolled) return;
    const height = headerRef.current?.offsetHeight || 0;
    setBarHeight((prev) => (prev === height ? prev : height));
  }, [scrolled, announcement, menus.length]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => {
      api
        .get('/search/suggest', { params: { q } })
        .then((r) => setSuggestions(r.data.suggestions || []))
        .catch(() => {});
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  const count = (cart.items || []).reduce((s, i) => s + i.qty, 0);

  function isCurrent(item) {
    if (pathname === item.href) return true;
    return item.children?.some((child) => pathname === child.href);
  }

  function submitSearch() {
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    setSuggestions([]);
    setSearchOpen(false);
    dispatch(closeMobileNav());
  }

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-40">
        {announcement && !scrolled && (
          <div className="overflow-hidden border-b border-[#D4AF6A]/20 bg-[#12100E] text-[#F5EFE6]">
            <div className="marquee-track flex w-max items-center gap-12 whitespace-nowrap px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em]">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="inline-flex items-center gap-12">
                  <span>{announcement}</span>
                  <BrandDiamond className="h-1.5 w-1.5 text-[#D4AF6A]" />
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          className={`relative border-b transition-all duration-500 ${
            scrolled
              ? 'border-[#D4AF6A]/25 bg-white/95 shadow-[0_6px_30px_rgba(18,16,14,0.08)] backdrop-blur-md'
              : 'border-[#E4DACB] bg-white/95 backdrop-blur-sm'
          }`}
        >
          <div className="container-pad hidden h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-8 lg:grid">
            <Link to="/" className="group flex items-center gap-3">
              <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#0a0a0a]/10 transition-transform duration-500 group-hover:scale-105">
                <img src="/logo.png" alt="AROMA LANE" className="h-full w-full object-contain" />
              </span>
              <span className="text-[13px] font-semibold uppercase tracking-[0.34em] text-[#0a0a0a]">
                {shopName}
              </span>
            </Link>

            <nav className="flex items-center justify-center gap-7 text-[11px] font-medium uppercase tracking-[0.2em] text-[#3a3a36]">
              {menus.map((item) => {
                const current = isCurrent(item);
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <Link
                      to={item.href}
                      data-active={current ? 'true' : 'false'}
                      className={`ink-link py-2 transition-colors hover:text-[#0a0a0a] ${
                        current ? 'text-[#0a0a0a]' : ''
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.children?.length > 0 && <IconChevron />}
                    </Link>

                    {item.children?.length > 0 && openMenu === item.label && (
                      <div className="fade-up absolute left-1/2 top-full z-50 min-w-52 -translate-x-1/2 border border-[#0a0a0a]/15 bg-white p-4 shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
                        <div className="grid gap-2.5 text-[11px] uppercase tracking-[0.16em] text-[#4a4a46]">
                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              to={child.href}
                              className="flex items-center justify-between py-1 transition-all hover:translate-x-1 hover:text-[#0a0a0a]"
                            >
                              <span>{child.label}</span>
                              <span className="text-[9px] opacity-40">↗</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="flex items-center justify-end gap-4 text-[#0a0a0a]">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={isDarkTheme ? 'Light Mode' : 'Dark Mode'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-all ${
                  isDarkTheme
                    ? 'border-[#D4AF6A]/45 bg-[#D4AF6A]/15 text-[#F5EFE6] hover:bg-[#D4AF6A] hover:text-[#12100E]'
                    : 'border-[#191512]/20 bg-[#F7F2EA] text-[#191512] hover:bg-[#191512] hover:text-[#F5EFE6]'
                }`}
              >
                {isDarkTheme ? <IconSun /> : <IconMoon />}
                <span>{isDarkTheme ? 'Light' : 'Dark'}</span>
              </button>

              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((open) => !open)}
                className="transition-opacity hover:opacity-55"
              >
                <IconSearch />
              </button>

              <Link
                to={user ? '/account' : '/account/login'}
                aria-label={user ? 'Account' : 'Login'}
                className="transition-opacity hover:opacity-55"
              >
                <IconUser />
              </Link>

              <Link
                to="/account/wishlist"
                aria-label="Wishlist"
                className="transition-opacity hover:opacity-55"
              >
                <IconHeart />
              </Link>

              <button
                type="button"
                aria-label="Bag"
                onClick={() => dispatch(openCart())}
                className="relative inline-flex items-center gap-1.5 transition-opacity hover:opacity-65"
              >
                <IconBag />
                {count > 0 && (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#0a0a0a] px-1 text-[9px] font-medium text-white tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="container-pad flex h-14 items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => dispatch(toggleMobileNav())}
              className={`flex h-9 w-9 flex-col items-start justify-center gap-1.5 ${
                isDarkTheme ? 'text-[#F2EDE4]' : 'text-[#181512]'
              }`}
            >
              <span className="block h-[1.5px] w-5 bg-current" />
              <span className="block h-[1.5px] w-3.5 bg-current" />
            </button>

            <Link
              to="/"
              className="flex min-w-0 items-center gap-2"
              onClick={() => dispatch(closeMobileNav())}
            >
              <img src="/logo.png" alt="AROMA LANE" className="h-8 w-8 shrink-0 object-contain" />
              <span className="truncate text-[11px] font-semibold uppercase tracking-[0.26em] text-[#0a0a0a]">
                {shopName}
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-3 text-[#0a0a0a]">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-current/20"
              >
                {isDarkTheme ? <IconSun /> : <IconMoon />}
              </button>
              <button type="button" aria-label="Search" onClick={() => setSearchOpen((o) => !o)}>
                <IconSearch />
              </button>
              <button
               type="button"
               aria-label="Bag"

    
                onClick={() => dispatch(openCart())}
                className="relative"
              >
                <IconBag />
                {count > 0 && (
                  <span className="absolute -right-2 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0a0a0a] px-1 text-[9px] text-white">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="fade-up border-t border-[#e3e3de] bg-white">
              <div className="container-pad py-4">
                <div className="flex items-center gap-3 border-b border-[#0a0a0a] pb-2">
                  <IconSearch />
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitSearch();
                      if (e.key === 'Escape') setSearchOpen(false);
                    }}
                    placeholder="Search perfumes, notes, houses…"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-[#8f8f89]"
                  />
                  <button
                    type="button"
                    onClick={submitSearch}
                    className="shrink-0 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a] hover:opacity-60"
                  >
                    Search →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="shrink-0 pl-2 text-xs text-[#666661] hover:text-[#0a0a0a]"
                  >
                    ✕
                  </button>
                </div>

                {suggestions.length > 0 && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {suggestions.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/products/${s.slug}`}
                        className="flex items-center gap-3 border border-transparent p-2 transition hover:border-[#0a0a0a]/15 hover:bg-[#f7f7f5]"
                        onClick={() => {
                          setSuggestions([]);
                          setSearchOpen(false);
                        }}
                      >
                        {s.image && <img src={s.image} alt="" className="h-12 w-10 object-cover" />}
                        <span className="font-display text-lg text-[#0a0a0a]">{s.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-[#0a0a0a] transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {mobileNavOpen && (
          <div
            className="backdrop-enter fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => dispatch(closeMobileNav())}
          >
            <div
              className={`drawer-enter-left flex h-full w-[85%] max-w-sm flex-col p-6 shadow-2xl ${
                isDarkTheme ? 'bg-[#12100E] text-[#F2EDE4]' : 'bg-[#FAF6EF] text-[#181512]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#e3e3de] pb-5">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="" className="h-9 w-9 object-contain" />
                  <span className="text-xs font-semibold uppercase tracking-[0.26em]">{shopName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(closeMobileNav())}
                  className="text-[10px] uppercase tracking-[0.2em] text-[#666661]"
                >
                  Close ✕
                </button>
              </div>

              <div className="mt-5 flex items-center border-b border-[#0a0a0a] pb-2">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitSearch();
                  }}
                  placeholder="Search fragrances…"
                  className="w-full bg-transparent text-sm outline-none"
                />
                <button type="button" onClick={submitSearch} className="text-xs uppercase tracking-widest">
                  Go
                </button>
              </div>

              <div className="mt-6 flex-1 space-y-5 overflow-y-auto">
                {menus.map((item) => (
                  <div key={item.label} className="border-b border-[#ecece7] pb-4">
                    <Link
                      to={item.href}
                      onClick={() => dispatch(closeMobileNav())}
                      className="font-display text-2xl text-[#0a0a0a]"
                    >
                      {item.label}
                    </Link>
                    {item.children?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs uppercase tracking-[0.14em] text-[#666661]">
                        {item.children.map((c) => (
                          <Link
                            key={c.href}
                            to={c.href}
                            onClick={() => dispatch(closeMobileNav())}
                            className="hover:text-[#0a0a0a]"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#e3e3de] pt-5 text-[11px] uppercase tracking-[0.18em]">
                <Link
                  to={user ? '/account' : '/account/login'}
                  onClick={() => dispatch(closeMobileNav())}
                  className="border border-[#0a0a0a] py-2.5 text-center"
                >
                  {user ? 'Account' : 'Login'}
                </Link>
                <Link
                  to="/account/wishlist"
                  onClick={() => dispatch(closeMobileNav())}
                  className="border border-[#d6d6d0] py-2.5 text-center"
                >
                  Wishlist
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
      <div aria-hidden="true" style={{ height: barHeight }} />
    </>
  );
}
