import { lazy, Suspense, useEffect, useState } from 'react';
import { ExternalLink, Menu, X } from 'lucide-react';
import LandingPage from './LandingPage.jsx';
import Footer from './Footer.jsx';
const DownloadPage = lazy(() => import('./DownloadPage.jsx'));
const ChangelogPage = lazy(() => import('./ChangelogPage.jsx'));
const PrivacyPage = lazy(() => import('./PrivacyPage.jsx'));

function getPageFromPath() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (path === 'changelog' || path === 'privacy' || path === 'download') return path;
  return 'home';
}

export default function App() {
  const [page, setPage] = useState(getPageFromPath);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMobileBanner, setShowMobileBanner] = useState(true);

  useEffect(() => {
    const onPop = () => setPage(getPageFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigate = (nextPage) => {
    const nextUrl = nextPage === 'home' ? '/' : '/' + nextPage;
    if (window.location.pathname !== nextUrl) window.history.pushState({}, '', nextUrl);
    setPage(nextPage);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="lowpoly-bg min-h-screen flex flex-col text-(--ink-strong)">
      <svg aria-hidden="true" className="pointer-events-none fixed h-0 w-0">
        <defs>
          <filter id="ray-glow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="8" result="glow" />
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="7" result="noise" />
            <feColorMatrix type="matrix" in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.75 0.35" result="grainMask" />
            <feComposite in="glow" in2="grainMask" operator="in" />
          </filter>
          <filter id="ray-glow-mobile" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id="amber-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" result="n" />
            <feColorMatrix type="saturate" values="0" in="n" result="g" />
            <feComponentTransfer in="g">
              <feFuncR type="linear" slope="4" intercept="-1.5" />
              <feFuncG type="linear" slope="4" intercept="-1.5" />
              <feFuncB type="linear" slope="4" intercept="-1.5" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      <header className="fixed top-4 inset-x-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 z-40 transition-all duration-300 ease-out">
        <div className="flex items-center gap-2 md:block">
          <div
            className={`flex min-h-11 w-[85%] md:w-auto items-center justify-between gap-3 rounded-xl border px-3.5 backdrop-blur-md transition-all duration-300 ${scrolled ? 'shadow-lg shadow-black/40' : 'shadow-sm shadow-black/20'
              }`}
            style={{
              borderColor: 'var(--border-main)',
              backgroundColor: scrolled ? 'var(--nav-bg-scrolled)' : 'var(--nav-bg)',
            }}
          >
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex min-h-11 items-center gap-2.5 text-left text-sm font-semibold tracking-tight text-(--ink-strong) hover:text-(--accent-ink) transition-colors cursor-pointer"
            >
              <img src="./easterite.svg" alt="Easterite" className="h-5 w-5" />
              <span>Easterite</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('download')}
              className="md:hidden inline-flex min-h-8 cursor-pointer items-center rounded-lg bg-amber-500 px-3.5 text-xs font-semibold text-stone-950 transition-colors hover:bg-amber-400"
            >
              Download
            </button>

            <nav className="hidden md:flex items-center gap-3 text-xs" aria-label="Primary">
              {[
                { id: 'home', label: 'Overview' },
                { id: 'changelog', label: 'Changelog' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`min-h-11 px-2 cursor-pointer transition-colors ${page === item.id ? 'text-(--ink-strong) font-semibold' : 'text-(--ink-muted) hover:text-(--ink-strong)'
                    }`}
                >
                  {item.label}
                </button>
              ))}
              <a
                href="https://github.com/easterite/easterite"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-2 text-(--ink-muted) hover:text-(--accent-ink) transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => navigate('download')}
                className="ml-1 inline-flex min-h-8 cursor-pointer items-center rounded-lg bg-amber-500 px-3.5 text-xs font-semibold text-stone-950 transition-colors hover:bg-amber-400"
              >
                Download
              </button>
            </nav>

          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex w-[15%] min-h-11 items-center justify-center rounded-xl border backdrop-blur-md text-(--ink-body) hover:text-(--ink-strong) cursor-pointer"
            style={{
              borderColor: 'var(--border-main)',
              backgroundColor: scrolled ? 'var(--nav-bg-scrolled)' : 'var(--nav-bg)',
            }}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div
            className="md:hidden mt-2 rounded-xl border p-2 shadow-lg shadow-black/40 backdrop-blur-md space-y-1"
            style={{ borderColor: 'var(--border-main)', backgroundColor: 'var(--nav-bg-scrolled)' }}
          >
            {[
              { id: 'home', label: 'Overview' },
              { id: 'changelog', label: 'Changelog' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full min-h-11 rounded-lg px-3 py-2.5 text-left text-sm cursor-pointer ${page === item.id
                  ? 'bg-(--surface-active) text-(--ink-strong) font-semibold'
                  : 'text-(--ink-muted) hover:text-(--ink-strong)'
                  }`}
              >
                {item.label}
              </button>
            ))}
            <a
              href="https://github.com/easterite/easterite"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-lg px-3 py-2.5 text-sm text-(--ink-muted) hover:text-(--ink-strong)"
            >
              <span>GitHub</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">
        {page === 'home' && <LandingPage />}
        <Suspense fallback={null}>
          {page === 'download' && <DownloadPage />}
          {page === 'changelog' && <ChangelogPage />}
          {page === 'privacy' && <PrivacyPage />}
        </Suspense>
      </main>
      {showMobileBanner && (
        <div
          role="status"
          className="fixed bottom-3 inset-x-3 z-40 flex text-left items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-[#0e0e11]/95 px-3.5 py-2.5 text-xs text-zinc-200 shadow-lg shadow-black/50 backdrop-blur-md md:hidden"
        >
          <span>Best experienced on desktop.<br />Easterite installs on Windows, macOS &amp; Linux.</span>
          <button
            type="button"
            onClick={() => setShowMobileBanner(false)}
            aria-label="Dismiss banner"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <Footer navigate={navigate} />
    </div>
  );
}
