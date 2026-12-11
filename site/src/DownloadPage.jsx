import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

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
      <h1 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
        Download Easterite
      </h1>
      <p className="mt-2 text-[18px] text-(--ink-muted)">
        Install the MCP server, agent skills and the desktop viewer with one command.
      </p>

      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[20px] font-bold text-(--ink-strong)">Easterite MCP + Skills</h2>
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
                ? 'curl -fsSL https://raw.githubusercontent.com/easterite/easterite/main/install.sh | sh'
                : 'irm https://raw.githubusercontent.com/easterite/easterite/main/install.ps1 | iex'}
            </code>
            <button
              type="button"
              onClick={() => {
                const cmd = shell === 'unix'
                  ? 'curl -fsSL https://raw.githubusercontent.com/easterite/easterite/main/install.sh | sh'
                  : 'irm https://raw.githubusercontent.com/easterite/easterite/main/install.ps1 | iex';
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
    </section>
  );
}
