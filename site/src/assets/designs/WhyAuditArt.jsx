import { useEffect, useState } from 'react';
import { FileText, Loader2, Terminal } from 'lucide-react';
import PromptBar from './PromptBar.jsx';

const CMD = '/easterite-audit';

export default function WhyAuditArt() {
  // stage: 'typing' | 'thinking' | 'read' | 'git' | 'done'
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
      const t = setTimeout(() => setStage('git'), 500);
      return () => clearTimeout(t);
    }

    if (stage === 'git') {
      const t = setTimeout(() => setStage('done'), 550);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => {
      setCharCount(0);
      setStage('typing');
    }, 3800);
    return () => clearTimeout(t);
  }, [stage, charCount]);

  const showUser = stage !== 'typing';
  const showRead = stage === 'read' || stage === 'git' || stage === 'done';
  const showGit = stage === 'git' || stage === 'done';

  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between p-5 pb-16 sm:p-8 sm:pb-24"
    >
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

            {showGit && (
              <div className="flex items-center gap-2">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.08] text-zinc-200">
                  <Terminal className="h-3 w-3" />
                </span>
                <span>Ran</span>
                <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                  git status --short
                </code>
              </div>
            )}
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
                  Update Footer layout and WhySection cards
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
          </div>
        )}
      </div>

      <PromptBar
        text={stage === 'typing' ? CMD.slice(0, charCount) : ''}
        active={stage === 'typing'}
      />
    </div>
  );
}
