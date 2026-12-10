import { AudioLines, ChevronDown, Mic, Plus } from 'lucide-react';

export default function PromptBar({ text, active = false }) {
  return (
    <div className="mt-6 w-full rounded-2xl border border-white/10 bg-[#2b2a28] p-4 shadow-lg shadow-black/30">
      <div className="min-h-[36px] text-sm">
        {active ? (
          <span className="font-mono text-zinc-100">
            {text}
            <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-amber-400 align-middle" />
          </span>
        ) : (
          <span className="text-zinc-400">{text || 'How can I help you today?'}</span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300">
          <Plus className="h-4 w-4" />
        </span>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-medium text-zinc-200">Opus 5.5</span>
          <span className="text-zinc-400">Low</span>
          <span className="inline-flex items-center gap-0.5 text-zinc-300">
            <Mic className="h-3.5 w-3.5" />
            <ChevronDown className="h-3 w-3 opacity-70" />
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300">
            <AudioLines className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
