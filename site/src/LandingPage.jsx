import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import LowPolyBackdrop from './assets/designs/LowPolyBackdrop.jsx';
import WhySection from './WhySection.jsx';
import HowItWorksSection from './HowItWorksSection.jsx';
import MustSection from './MustSection.jsx';
import FaqSection from './FaqSection.jsx';

function RayInstallCta() {
  const spinnerRef = useRef(null);
  const hoveredRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let angle = 0;
    let vel = 100;
    let last = performance.now();
    let raf = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const targetVel = hoveredRef.current ? 900 : 100;
      vel += (targetVel - vel) * (hoveredRef.current ? 0.14 : 0.05);
      angle = (angle + vel * dt) % 360;
      if (spinnerRef.current) {
        spinnerRef.current.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(1)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onEnter = () => {
    hoveredRef.current = true;
    setHovered(true);
  };

  const onLeave = () => {
    hoveredRef.current = false;
    setHovered(false);
  };

  return (
    <div className="mt-8 flex justify-center">
      <div
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        className="relative inline-flex overflow-hidden rounded-full bg-amber-500/15 p-[1.5px] transition-shadow duration-500"
        style={{ boxShadow: hovered ? '0 0 28px rgba(245, 158, 11, 0.35)' : '0 0 20px rgba(245, 158, 11, 0.12)' }}
      >
        <span
          ref={spinnerRef}
          aria-hidden="true"
          className={`ray-beam-spinner transition-opacity duration-300 ${hovered ? 'opacity-30' : 'opacity-100'}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full bg-amber-500 transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'
            }`}
        />
        <a
          href="https://github.com/easterite/easterite#install"
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-[#141418] px-6 py-2 text-sm font-medium"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-amber-500 transition-transform duration-450 ease-out ${hovered ? 'translate-y-0' : 'translate-y-[150%]'
              }`}
          >
            <svg
              viewBox="0 0 240 12"
              preserveAspectRatio="none"
              className="wave-crest absolute -top-2.5 left-0 h-3 w-[200%] fill-amber-500"
            >
              <path d="M0,6 Q30,0 60,6 T120,6 T180,6 T240,6 L240,12 L0,12 Z" />
            </svg>
          </span>
          <Download
            className={`relative z-10 h-4 w-4 transition-colors duration-300 ${hovered ? 'text-stone-950' : 'text-amber-400'
              }`}
          />
          <span
            className={`relative z-10 transition-colors duration-300 ${hovered ? 'text-stone-950 font-semibold' : 'text-zinc-100'
              }`}
          >
            Install Easterite MCP
          </span>
        </a>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const sheetRef = useRef(null);
  const innerRef = useRef(null);
  const rayRef = useRef(null);
  const heroContentRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let target = 0;
    let raf = 0;

    let cachedContentH = 0;
    let cachedVh = window.innerHeight || 1;
    let cachedRatio = 0.91;
    let isDesktop = (window.innerWidth || 0) >= 768;

    const syncHeights = () => {
      if (!sheetRef.current || !innerRef.current) return;
      cachedVh = window.innerHeight || 1;
      isDesktop = (window.innerWidth || 0) >= 768;
      if (!isDesktop) {
        sheetRef.current.style.height = '';
        innerRef.current.style.transform = '';
        if (rayRef.current) {
          rayRef.current.style.opacity = '0';
          rayRef.current.style.visibility = 'hidden';
        }
        if (heroContentRef.current) heroContentRef.current.style.opacity = '1';
        return;
      }
      const panelH = cachedVh * cachedRatio;
      cachedContentH = innerRef.current.scrollHeight;
      sheetRef.current.style.height = `${Math.max(panelH, cachedContentH)}px`;
    };

    const updateFromScroll = () => {
      if (!isDesktop || !sheetRef.current || reduced) return 0;
      const vh = cachedVh;
      const top = sheetRef.current.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (vh - top) / vh));
      const raw = Math.min(1, Math.max(0, (progress - 0.5) / 0.3));

      if (innerRef.current) {
        const panelH = vh * cachedRatio;
        const maxScroll = Math.max(0, cachedContentH - panelH);
        const pinnedOffset = Math.min(maxScroll, Math.max(0, vh * (1 - cachedRatio) - top));
        innerRef.current.style.transform = `translate3d(0, ${(-pinnedOffset).toFixed(1)}px, 0)`;
      }

      return raw * raw * (3 - 2 * raw);
    };

    const tick = () => {
      raf = 0;
      if (!isDesktop) return;
      target = updateFromScroll();
      if (!rayRef.current) return;
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.002) {
        current = target;
      } else {
        raf = requestAnimationFrame(tick);
      }
      rayRef.current.style.opacity = current.toFixed(3);
      rayRef.current.style.visibility = current > 0.002 ? 'visible' : 'hidden';
      if (heroContentRef.current) heroContentRef.current.style.opacity = (1 - current).toFixed(3);
    };

    const onScroll = () => {
      if (!isDesktop) return;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onResize = () => {
      syncHeights();
      onScroll();
    };

    const ro = typeof ResizeObserver !== 'undefined' && innerRef.current
      ? new ResizeObserver(onResize)
      : null;
    if (ro && innerRef.current) ro.observe(innerRef.current);

    syncHeights();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="animate-fade-up flex w-full flex-col">
      <style>{'@keyframes hero-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }'}</style>
      <div className="relative w-full">
        {/* Pinned 100vh Hero */}
        <section
          className="md:sticky md:top-0 z-0 overflow-hidden min-h-screen flex flex-col justify-center bg-[#060608] pt-24 pb-16"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <LowPolyBackdrop />
          {/* Full-hero grained amber-500 flood: 0% below 50% scroll, solid #f59e0b at 80% */}
          <div
            ref={rayRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#f59e0b]"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <svg aria-hidden="true" className="hidden md:block h-full w-full opacity-25 mix-blend-soft-light">
              <rect width="100%" height="100%" filter="url(#amber-grain)" />
            </svg>
          </div>
          <div ref={heroContentRef} className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 will-change-[opacity]">
            <div className="flex flex-col items-center text-center">
              <h1 className="max-w-3xl text-[40px] font-bold tracking-tight text-(--ink-strong) sm:text-[56px] sm:leading-[1.12]">
                Get a receipt for every file your AI agent edits.
              </h1>
              <p style={{ animation: 'hero-in 1200ms cubic-bezier(0.16, 1, 0.3, 1) 220ms both' }} className="mt-4 max-w-2xl mx-auto text-[20px] leading-relaxed text-(--ink-body)">
                Checks for secrets, circular imports, duplicate code, and which files your change breaks, then logs it all.
              </p>
              <div style={{ animation: 'hero-in 1200ms cubic-bezier(0.16, 1, 0.3, 1) 440ms both' }}><RayInstallCta /></div>
            </div>
          </div>
        </section>

        {/* Curved rising sheet: pins at 10vh (90% scrolled up) while WhySection scrolls inside */}
        <div ref={sheetRef} className="relative z-10">
          <div
            className="md:sticky md:top-[10vh] md:h-[90vh] md:overflow-hidden rounded-t-[40px] sm:rounded-t-[72px] border-t bg-[#060608]"
            style={{ borderColor: 'var(--border-main)', boxShadow: '0 -24px 60px rgba(0, 0, 0, 0.65)' }}
          >
            <div ref={innerRef} className="md:will-change-transform">
              <WhySection />
            </div>
          </div>
        </div>
      </div>
      <HowItWorksSection />
      <MustSection />
      <FaqSection />
    </div>
  );
}
