import { useState } from 'react';
import { Plus } from 'lucide-react';

const FAQS = [
  {
    q: 'Does Easterite send my code anywhere?',
    a: 'No. The MCP server runs locally on your machine and writes receipts to .easterite/runs.jsonl in your repo.',
  },
  {
    q: 'Do I need the desktop app?',
    a: 'No. The desktop app is optional. The MCP server works standalone inside your editor or agent.',
  },
  {
    q: 'What does each audit check?',
    a: 'It checks the files you changed for common secret patterns, circular imports, duplicate code blocks, and impacted callers.',
  },
  {
    q: 'Which AI agents work with it?',
    a: 'Any MCP-compatible client, including Claude Code, Cursor, Antigravity, and Codex.',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="relative z-10 bg-[#060608] py-20 sm:py-24">
      <div className="mx-auto w-[92vw] sm:w-[80vw] max-w-3xl">
        <h2 className="text-center text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
          FAQ
        </h2>

        <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-mono text-[12px] ${
                        isOpen ? 'text-amber-300' : 'text-zinc-600'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`text-[20px] font-bold transition-colors ${
                        isOpen ? 'text-(--ink-strong)' : 'text-zinc-300 hover:text-(--ink-strong)'
                      }`}
                    >
                      {item.q}
                    </span>
                  </div>
                  <Plus
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-45 text-amber-300' : 'text-zinc-500'
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pl-9 text-[18px] leading-relaxed text-zinc-400">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
