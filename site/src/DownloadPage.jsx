import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

function WindowsIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M3 5.5 10.5 4.4v7H3v-5.9Zm8.6-1.2L21 3v8.4h-9.4V4.3ZM3 12.6h7.5v7L3 18.5v-5.9Zm8.6 0H21V21l-9.4-1.3v-7.1Z" />
    </svg>
  );
}

function AppleIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.36 12.76c-.02-2.08 1.7-3.09 1.78-3.14-.97-1.42-2.48-1.61-3.02-1.64-1.28-.13-2.51.76-3.16.76-.66 0-1.66-.74-2.73-.72-1.4.02-2.7.82-3.42 2.08-1.47 2.54-.38 6.3 1.04 8.36.7 1.01 1.53 2.14 2.62 2.1 1.06-.04 1.46-.68 2.74-.68 1.28 0 1.64.68 2.75.66 1.14-.02 1.86-1.02 2.55-2.04.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.29-.88-2.31-3.36ZM14.3 6.62c.58-.71.98-1.69.87-2.67-.84.03-1.87.56-2.47 1.27-.54.62-1.01 1.62-.89 2.58.94.07 1.91-.48 2.49-1.18Z" />
    </svg>
  );
}

function LinuxIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.5c-2.2 0-3.8 1.7-3.8 4.1 0 1.2.4 2.4.7 3.3-.9 1.1-1.9 2.7-1.9 4.7 0 1.5.5 2.7 1.3 3.5-.7.3-1.3.9-1.3 1.7 0 .9.8 1.7 2.1 1.7 1.1 0 2-.5 2.9-.5s1.8.5 2.9.5c1.3 0 2.1-.8 2.1-1.7 0-.8-.6-1.4-1.3-1.7.8-.8 1.3-2 1.3-3.5 0-2-1-3.6-1.9-4.7.3-.9.7-2.1.7-3.3 0-2.4-1.6-4.1-3.8-4.1Zm-1.4 3.4a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Zm2.8 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5ZM12 8.4c.9 0 1.7.5 1.7 1 0 .5-.8 1.1-1.7 1.1s-1.7-.6-1.7-1.1c0-.5.8-1 1.7-1Z" />
    </svg>
  );
}

// Add new releases at the top (e.g. ['v0.1.1', 'v0.1.0']) to stack version buttons automatically
const RELEASES = ['v0.1.0'];

const DESKTOP_OS = [
  {
    id: 'windows', rayGrad: 'url(#dl-ray-win)',
    label: 'Windows',
    icon: WindowsIcon,
    bg: '#08101c',
    border: 'rgba(96, 165, 250, 0.25)',
    glow: 'linear-gradient(180deg, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0.02) 100%)',
    buttons: RELEASES.map((v) => ({
      label: `Windows ${v}`,
      filename: `easterite-${v}-windows-x64.exe`,
      href: `https://github.com/gozajpeg/easterite/releases/download/${v}/easterite-windows-x64.exe`,
    })),
  },
  {
    id: 'macos', rayGrad: 'url(#dl-ray-mac)',
    label: 'macOS',
    icon: AppleIcon,
    bg: '#101014',
    border: 'rgba(212, 212, 216, 0.22)',
    glow: 'linear-gradient(180deg, rgba(212, 212, 216, 0.11) 0%, rgba(212, 212, 216, 0.02) 100%)',
    buttons: RELEASES.map((v) => ({
      label: `macOS ${v}`,
      filename: `easterite-${v}-macos-universal`,
      href: `https://github.com/gozajpeg/easterite/releases/download/${v}/easterite-macos-universal`,
    })),
  },
  {
    id: 'linux', rayGrad: 'url(#dl-ray-linux)',
    label: 'Linux',
    icon: LinuxIcon,
    bg: '#140f06',
    border: 'rgba(251, 191, 36, 0.25)',
    glow: 'linear-gradient(180deg, rgba(245, 158, 11, 0.14) 0%, rgba(245, 158, 11, 0.02) 100%)',
    buttons: RELEASES.map((v) => ({
      label: `Linux ${v}`,
      filename: `easterite-${v}-linux-x64`,
      href: `https://github.com/gozajpeg/easterite/releases/download/${v}/easterite-linux-x64`,
    })),
  },
];

export default function DownloadPage() {
  const [shell, setShell] = useState('unix');
  const [copied, setCopied] = useState(false);
  const [copiedGh, setCopiedGh] = useState(false);

  const curlCmd =
    shell === 'unix'
      ? `curl -fsSL https://easterite.pages.dev/install.sh | sh`
      : `irm https://easterite.pages.dev/install.ps1 | iex`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(curlCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="animate-fade-up mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <linearGradient id="dl-ray-win" x1="0%" y1="0%" x2="65%" y2="65%">
            <stop offset="0%" stopColor="#dbeafe" stopOpacity="1" />
            <stop offset="30%" stopColor="#60a5fa" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#3b82f6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dl-ray-mac" x1="50%" y1="0%" x2="50%" y2="14%">
            <stop offset="0%" stopColor="#f4f4f5" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#d4d4d8" stopOpacity="0.7" />
            <stop offset="70%" stopColor="#a1a1aa" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dl-ray-linux" x1="100%" y1="0%" x2="35%" y2="65%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
            <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <h1 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
        Download Easterite
      </h1>
      <p className="mt-2 text-[18px] text-(--ink-muted)">
        Install the MCP server and agent skills with one command, or grab the optional desktop viewer.
      </p>

      {/* 1. MCP + Skills */}
      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[20px] font-bold text-(--ink-strong)">1. Easterite MCP + Skills</h2>
          </div>
          <div className="flex rounded-full border border-white/10 bg-[#060608] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setShell('unix')}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${shell === 'unix' ? 'bg-amber-500/20 text-amber-200' : 'text-zinc-400 hover:text-white'
                }`}
            >
              macOS / Linux
            </button>
            <button
              type="button"
              onClick={() => setShell('win')}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${shell === 'win' ? 'bg-amber-500/20 text-amber-200' : 'text-zinc-400 hover:text-white'
                }`}
            >
              Windows
            </button>
          </div>
        </div>

        <h3 className="mt-5 text-[20px] font-bold text-(--ink-strong)">Recommended</h3>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#060608] px-4 py-3">
          <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-white sm:text-[13px]">
            {curlCmd}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy command"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-5">
          <h3 className="text-[20px] font-bold text-(--ink-strong)">Prefer GitHub</h3>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#060608] px-4 py-3">
            <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-zinc-300 sm:text-[13px]">
              {shell === 'unix'
                ? 'curl -fsSL https://raw.githubusercontent.com/gozajpeg/easterite/main/install.sh | sh'
                : 'irm https://raw.githubusercontent.com/gozajpeg/easterite/main/install.ps1 | iex'}
            </code>
            <button
              type="button"
              onClick={() => {
                const cmd = shell === 'unix'
                  ? 'curl -fsSL https://raw.githubusercontent.com/gozajpeg/easterite/main/install.sh | sh'
                  : 'irm https://raw.githubusercontent.com/gozajpeg/easterite/main/install.ps1 | iex';
                navigator.clipboard?.writeText(cmd);
                setCopiedGh(true);
                setTimeout(() => setCopiedGh(false), 1800);
              }}
              aria-label="Copy GitHub command"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              {copiedGh ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

      </div>

      {/* 2. Optional Desktop App: standalone 3-column OS grid with color + grain */}
      <div className="mt-12">
        <h2 className="text-[20px] font-bold text-(--ink-strong)">2. Desktop Receipt Viewer (Optional)</h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {DESKTOP_OS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="flex flex-col gap-3">
                <div className="relative">
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible">
                    <rect x="0.5" y="0.5" width="calc(100% - 1px)" height="calc(100% - 1px)" rx="16" fill="none" stroke={item.rayGrad} strokeWidth="16" filter="url(#ray-glow)" />
                  </svg>
                  <div
                    className="relative z-10 flex flex-col items-center justify-center overflow-hidden rounded-2xl px-5 py-8 text-center"
                    style={{
                      backgroundColor: item.bg,
                      backgroundImage: item.glow,
                    }}
                  >
                    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-25 mix-blend-soft-light">
                      <rect width="100%" height="100%" filter="url(#amber-grain)" />
                    </svg>
                    <Icon className={`relative z-10 h-8 w-8 text-white`} />
                    <span className="relative z-10 mt-3 text-[20px] font-bold text-(--ink-strong)">
                      {item.label}
                    </span>
                  </div>
                  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full">
                    <rect x="0.5" y="0.5" width="calc(100% - 1px)" height="calc(100% - 1px)" rx="16" fill="none" stroke={item.rayGrad} strokeWidth="1.25" />
                  </svg>
                </div>

                <div className="flex flex-col gap-2">
                  {item.buttons.map((btn) => (
                    <a
                      key={btn.label}
                      href={btn.href}
                      download={btn.filename}
                      className="inline-flex h-9 items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 font-mono text-[11.5px] text-white transition-colors hover:border-white/20 hover:bg-white/[0.09]"
                    >
                      <span>{btn.label}</span>
                      <Download className="h-3.5 w-3.5 text-white" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
