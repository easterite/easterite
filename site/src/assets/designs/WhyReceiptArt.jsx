import { Check, Terminal } from 'lucide-react';
import PromptBar from './PromptBar.jsx';

const EDITED_FILES = [
  { action: 'Created', name: 'index.html', diff: '+18' },
  { action: 'Created', name: 'App.jsx', diff: '+42' },
  { action: 'Edited', name: 'LandingPage.jsx', diff: '+65 -12' },
  { action: 'Edited', name: 'Section.jsx', diff: '+48 -8' },
  { action: 'Edited', name: 'Footer.jsx', diff: '+34' },
];

export default function WhyReceiptArt() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col justify-between p-5 pb-16 sm:p-8 sm:pb-24"
    >
      {/* Top: User prompt, multi-file edit timeline, build, and audit_changes receipt */}
      <div className="space-y-3.5">
        <div className="flex justify-end">
          <div className="rounded-2xl rounded-br-sm border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-zinc-200">
            make a website NO MISTAKES
          </div>
        </div>

        <div className="space-y-2 text-xs sm:text-sm text-zinc-300">
          {EDITED_FILES.map((file) => (
            <div key={file.name} className="flex items-center gap-2.5 text-zinc-400">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.08] text-zinc-200">
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>{file.action}</span>
              <code className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-xs text-zinc-200">
                {file.name} <span className="text-emerald-400">{file.diff}</span>
              </code>
            </div>
          ))}

          <div className="flex items-center gap-2.5 text-zinc-400">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.08] text-zinc-300">
              <Terminal className="h-3 w-3" />
            </span>
            <span>Ran</span>
            <code className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-xs text-zinc-200">
              npm run build
            </code>
            <span className="font-mono text-xs text-emerald-400">✓ 2.4s</span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-zinc-200">
            <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-[#e5ba68]">
              easterite
            </code>
            <span>MCP</span>
            <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-[#e5ba68]">
              audit_changes
            </code>
            <span>:</span>
            <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-[#e5ba68]">
              0
            </code>
            <span>cycles,</span>
            <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-[#e5ba68]">
              0
            </code>
            <span>duplicates,</span>
            <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-[#e5ba68]">
              0
            </code>
            <span>secrets</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">
            Done—built and audited with 0 issues.
          </p>
        </div>
      </div>

      <PromptBar />
    </div>
  );
}
