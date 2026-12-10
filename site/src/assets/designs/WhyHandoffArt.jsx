import { useEffect, useState } from 'react';
import {
  AudioLines,
  ChevronDown,
  FileText,
  Folder,
  GitBranch,
  Loader2,
  Mic,
  Monitor,
  Plus,
  ShieldCheck,
} from 'lucide-react';

const CMD = '/easterite-audit';

export default function WhyHandoffArt() {
  // stage: 'typing' | 'thinking' | 'read' | 'done'
  const [stage, setStage] = useState('typing');
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setStage('done');
      return;
    }

    if (stage === 'typing') {
      if (charCount < CMD.length) {
        const t = setTimeout(() => setCharCount((c) => c + 1), 50);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setStage('thinking'), 260);
      return () => clearTimeout(t);
    }

    if (stage === 'thinking') {
      const t = setTimeout(() => setStage('read'), 550);
      return () => clearTimeout(t);
    }

    if (stage === 'read') {
      const t = setTimeout(() => setStage('done'), 650);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => {
      setCharCount(0);
      setStage('typing');
    }, 3800);
    return () => clearTimeout(t);
  }, [stage, charCount]);

  const showUser = stage !== 'typing';
  const showRead = stage === 'read' || stage === 'done';

  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between p-5 pb-16 sm:p-8 sm:pb-24"
    >
      {/* Top: Agent handoff conversation */}
      <div className="space-y-3.5">
        {showUser && (
          <div className="flex justify-end">
            <div className="rounded-2xl rounded-br-sm border border-white/10 bg-white/[0.06] px-4 py-2 font-mono text-sm text-zinc-200">
              {CMD}
            </div>
          </div>
        )}

        {stage === 'thinking' && (
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#e5ba68]" />
            <span>Thinking...</span>
          </div>
        )}

        {showRead && (
          <div className="space-y-1.5 text-xs text-zinc-400">
            <div className="text-[11px] text-zinc-500">Thought for 1s</div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.08] text-zinc-200">
                <FileText className="h-3 w-3" />
              </span>
              <span>Read</span>
              <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                .easterite/runs.jsonl
              </code>
              <span className="font-mono text-[11px] text-zinc-500">last 20</span>
            </div>
          </div>
        )}

        {stage === 'done' && (
          <div className="space-y-2.5 text-xs leading-relaxed text-zinc-300">
            <ul className="space-y-1.5 pl-1">
              <li className="flex flex-wrap items-center gap-1.5">
                <span className="text-zinc-500">•</span>
                <strong className="font-semibold text-zinc-200">Agent:</strong>
                <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-[#e5ba68]">
                  claude
                </code>
              </li>
              <li className="flex flex-wrap items-center gap-1.5">
                <span className="text-zinc-500">•</span>
                <strong className="font-semibold text-zinc-200">Summary:</strong>
                <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                  Add WhySection cards and Footer links
                </code>
              </li>
              <li className="flex flex-wrap items-center gap-1.5">
                <span className="text-zinc-500">•</span>
                <strong className="font-semibold text-zinc-200">Changed files:</strong>
                <span className="font-mono text-[11px] text-sky-400">site/src/index.html</span>
                <span className="text-zinc-500">,</span>
                <span className="font-mono text-[11px] text-sky-400">site/src/App.jsx</span>
                <span className="text-zinc-500">,</span>
                <span className="font-mono text-[11px] text-sky-400">site/src/LandingPage.jsx</span>
                <span className="text-zinc-500">,</span>
                <span className="font-mono text-[11px] text-sky-400">site/src/Section.jsx</span>
                <span className="text-zinc-500">,</span>
                <span className="font-mono text-[11px] text-sky-400">site/src/Footer.jsx</span>
              </li>
              <li className="flex flex-wrap items-center gap-1.5">
                <span className="text-zinc-500">•</span>
                <strong className="font-semibold text-zinc-200">Open warnings:</strong>
                <span className="text-zinc-400">
                  Secrets / Cycles / Duplicates: None (<code className="font-mono text-zinc-300">[]</code>)
                </span>
              </li>
            </ul>

            <p className="text-zinc-300">
              I see <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-[#e5ba68]">claude</code> made this receipt—audited and confirmed{' '}
              <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-[#e5ba68]">0</code> issues.
            </p>
          </div>
        )}
      </div>

      {/* Bottom: Antigravity-style prompt bar */}
      <div className="mt-6 w-full rounded-2xl border border-white/10 bg-[#17171a] p-2 shadow-lg shadow-black/30">
        <div className="flex flex-wrap items-center gap-3 px-2.5 pt-1 pb-2 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <Monitor className="h-3 w-3" />
            <span>This Computer</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </span>
          <span className="inline-flex items-center gap-1">
            <Folder className="h-3 w-3" />
            <span>website</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </span>
          <span className="inline-flex items-center gap-1">
            <GitBranch className="h-3 w-3" />
            <span>master</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1e1e22] p-3">
          <div className="min-h-[30px] text-xs sm:text-sm">
            {stage === 'typing' ? (
              <span className="font-mono text-zinc-100">
                {CMD.slice(0, charCount)}
                <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-amber-400 align-middle" />
              </span>
            ) : (
              <span className="text-zinc-400">Ask anything, @ to mention, / for actions</span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <Plus className="h-3.5 w-3.5 text-zinc-400" />
              <span className="inline-flex items-center gap-1 font-medium text-zinc-200">
                <span>Gemini 4 Argon</span>
                <span className="font-normal text-zinc-400">High</span>
                <ChevronDown className="h-3 w-3 opacity-70" />
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-zinc-300">
              <span className="inline-flex items-center gap-1 text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
                <span>Turbo</span>
                <ChevronDown className="h-3 w-3 opacity-70" />
              </span>
              <Mic className="h-3.5 w-3.5 text-zinc-400" />
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-zinc-900">
                <AudioLines className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
