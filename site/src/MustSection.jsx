import { Check, X } from 'lucide-react';

const YES_REASONS = [
  'You work across multiple conversations. Long chats hit limits or get messy, and a new one starts with no memory. Receipts carry the context over.',
  "You're watching token costs. Checking only the edited files uses far fewer tokens than re-reading everything.",
  'You want the AI to verify its own work. It can confirm its previous edits are still correct before building on them.',
  'You switch between AI tools. Receipts live outside any one chat, so any agent can pick up where the last one stopped.',
];

const NO_REASONS = [
  'Your project is tiny. Re-reading a few files costs almost nothing.',
  'You already keep good notes or use Git. A commit history or a handoff note may be enough for you.',
  "You finish tasks in one conversation. If nothing needs to carry over, there's nothing to remember.",
  "You prefer minimal setup. It's one more MCP server to install.",
];

export default function MustSection() {
  return (
    <section className="relative z-10 bg-[#060608] py-20 sm:py-28">
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          {/* Light green: top-left */}
          <linearGradient id="must-ray-green" x1="0%" y1="0%" x2="42%" y2="42%">
            <stop offset="0%" stopColor="#dcfce7" stopOpacity="1" />
            <stop offset="30%" stopColor="#86efac" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#4ade80" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
          </linearGradient>
          {/* Light red: bottom-right */}
          <linearGradient id="must-ray-red" x1="100%" y1="100%" x2="58%" y2="58%">
            <stop offset="0%" stopColor="#fee2e2" stopOpacity="1" />
            <stop offset="30%" stopColor="#fca5a5" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#f87171" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f87171" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mx-auto w-[92vw] sm:w-[80vw] max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
            Is Easterite a must for you?
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Yes - light green top & left border ray */}
          <div className="relative">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            >
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="16"
                fill="none"
                stroke="url(#must-ray-green)"
                strokeWidth="16"
                filter="url(#ray-glow)"
              />
            </svg>
            <div
              className="relative z-10 overflow-hidden rounded-2xl border bg-[#0b120e] p-6 sm:p-8 md:h-[520px]"
              style={{
                borderColor: 'rgba(255, 255, 255, 0.1)',
                backgroundImage: 'linear-gradient(180deg, rgba(134, 239, 172, 0.05) 0%, rgba(134, 239, 172, 0.01) 100%)',
              }}
            >
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-[20px] font-semibold text-(--ink-strong)">Yes, if</span>
              </div>
              <ul className="space-y-4">
                {YES_REASONS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[18px] leading-relaxed text-zinc-200">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            >
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="16"
                fill="none"
                stroke="url(#must-ray-green)"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* No - light red right & bottom border ray */}
          <div className="relative">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            >
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="16"
                fill="none"
                stroke="url(#must-ray-red)"
                strokeWidth="16"
                filter="url(#ray-glow)"
              />
            </svg>
            <div
              className="relative z-10 overflow-hidden rounded-2xl border bg-[#130b0d] p-6 sm:p-8 md:h-[520px]"
              style={{
                borderColor: 'rgba(255, 255, 255, 0.1)',
                backgroundImage: 'linear-gradient(180deg, rgba(252, 165, 165, 0.05) 0%, rgba(252, 165, 165, 0.01) 100%)',
              }}
            >
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-400/15 text-rose-300">
                  <X className="h-3.5 w-3.5" />
                </span>
                <span className="text-[20px] font-semibold text-(--ink-strong)">No, if</span>
              </div>
              <ul className="space-y-4">
                {NO_REASONS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[18px] leading-relaxed text-zinc-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-300/80" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            >
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="16"
                fill="none"
                stroke="url(#must-ray-red)"
                strokeWidth="1.4"
              />
            </svg>
          </div>
        </div>

        <p className="mt-8 text-center text-[18px] text-zinc-500">
          The desktop app is completely optional — Easterite MCP runs standalone in your editor.
        </p>
      </div>
    </section>
  );
}
