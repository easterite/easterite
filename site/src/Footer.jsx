import { ArrowUpRight, Download } from 'lucide-react';

export default function Footer({ navigate }) {
  return (
    <footer
      className="relative z-10 flex flex-col justify-between overflow-hidden pt-20 pb-2 text-xs text-stone-900 sm:pt-24 sm:pb-3"
      style={{
        backgroundColor: '#060608', backgroundImage: 'linear-gradient(180deg, #060608 0%, rgba(245, 158, 11, 0.25) 45%, rgba(245, 158, 11, 0.72) 78%, #f59e0b 100%)',
      }}
    >
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-30 mix-blend-soft-light">
        <rect width="100%" height="100%" filter="url(#amber-grain)" />
      </svg>
      {/* Top: Merged CTA */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center sm:px-6">
        <h2 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
          Use Easterite Now!
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://github.com/gozajpeg/easterite#install"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-amber-300/40 bg-stone-950/70 px-5 text-[14px] font-medium text-amber-200 backdrop-blur-sm transition-colors hover:border-amber-200/70 hover:bg-stone-950/90"
          >
            <Download className="h-4 w-4 text-amber-300" />
            <span>Install Easterite MCP</span>
          </a>
        </div>
      </div>

      {/* Middle: Clickables */}
      <div className="relative z-10 mx-auto mt-12 flex w-full max-w-5xl flex-wrap items-center justify-center gap-3 px-4 text-sm font-medium text-white/90 sm:mt-16 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex min-h-11 items-center px-2 cursor-pointer transition-colors hover:text-white"
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => navigate('changelog')}
          className="inline-flex min-h-11 items-center px-2 cursor-pointer transition-colors hover:text-white"
        >
          Changelog
        </button>
        <button
          type="button"
          onClick={() => navigate('privacy')}
          className="inline-flex min-h-11 items-center px-2 cursor-pointer transition-colors hover:text-white"
        >
          Privacy Policy
        </button>
        <a
          href="https://github.com/gozajpeg/easterite"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-white"
        >
          GitHub
        </a>
        <a
          href="https://github.com/gozajpeg/easterite/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-white"
        >
          Apache-2.0 License
        </a>
      </div>

      {/* Bottom: Bigger logo + Easterite */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto mt-6 flex w-full items-center justify-center gap-[0.14em] px-4 text-[15vw] leading-none select-none sm:text-[13.5vw]"
      >
        <img src="./easterite.svg" alt="" className="h-[1em] w-[1em] shrink-0" />
        <span className="bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950/60 bg-clip-text pr-[0.06em] font-bold tracking-tighter text-transparent">
          Easterite
        </span>
      </div>
    </footer>
  );
}
