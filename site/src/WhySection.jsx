import WhyReceiptArt from './assets/designs/WhyReceiptArt.jsx';
import WhyAuditArt from './assets/designs/WhyAuditArt.jsx';
import WhyViewerArt from './assets/designs/WhyViewerArt.jsx';
import WhyHandoffArt from './assets/designs/WhyHandoffArt.jsx';

const REASONS = [
  {
    num: '01',
    title: 'Receipts for AI agents edits',
    body: 'Whenever an AI agent edits files, it leaves a receipt of what it touched.',
  },
  {
    num: '02',
    title: 'Quick catch-up for AI agents',
    body: "Agents can read a short receipt of past edits instead of re-scanning files, which can reduce token usage.",
  },
  {
    num: '03',
    title: 'Review receipts at a glance',
    body: 'A desktop app lets you review the receipts for every file your agents have edited.',
  },
  {
    num: '04',
    title: 'Know who touched what',
    body: 'Agents can read each other\'s receipts, so when something breaks, you can trace which agent last edited the file.',
  },
];

export default function WhySection() {
  return (
    <section className="relative flex min-h-screen flex-col justify-center py-20 sm:py-28">
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <linearGradient id="why-ray-l" x1="0%" y1="0%" x2="65%" y2="65%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
            <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="why-ray-r" x1="100%" y1="0%" x2="35%" y2="65%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
            <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <div className="mx-auto w-[92%] md:w-[80vw]">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[32px] font-semibold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.1]">
            Why Easterite
          </h2>
        </div>

        <div className="mt-16 space-y-16">
          {REASONS.map((item, idx) => {
            const flip = idx % 2 === 1;
            return (
              <div
                key={item.num}
                className={`grid items-center gap-8 ${flip ? 'md:grid-cols-[3fr_1fr]' : 'md:grid-cols-[1fr_3fr]'
                  }`}
              >
                <div className={flip ? 'md:order-2' : ''}>
                  <h3 className="text-[20px] font-bold leading-snug text-(--ink-strong)">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[20px] leading-relaxed text-(--ink-muted)">
                    {item.body}
                  </p>
                </div>

                {/* 60% width x 600px design container */}
                <div
                  className={`-m-6 p-6 ${flip ? 'md:order-1' : ''}`}
                  style={{
                    maskImage: 'linear-gradient(to bottom, #000 45%, rgba(0, 0, 0, 0.72) 65%, rgba(0, 0, 0, 0.28) 84%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, #000 45%, rgba(0, 0, 0, 0.72) 65%, rgba(0, 0, 0, 0.28) 84%, transparent 100%)',
                  }}
                >
                  <div className="relative">
                    {/* Grained ray radiating outside the border */}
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
                        stroke={flip ? 'url(#why-ray-r)' : 'url(#why-ray-l)'}
                        strokeWidth="16"
                        filter="url(#ray-glow)"
                      />
                    </svg>

                    <div
                      className="relative z-10 h-[500px] overflow-hidden rounded-2xl border bg-[#222224] sm:h-[600px]"
                      style={{
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        backgroundImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 100%)',
                      }}
                    >
                      {idx === 0 && <WhyReceiptArt />}
                      {idx === 1 && <WhyAuditArt />}
                      {idx === 2 && <WhyViewerArt />}
                      {idx === 3 && <WhyHandoffArt />}
                    </div>

                    {/* Crisp amber border stroke */}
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
                        stroke={flip ? 'url(#why-ray-r)' : 'url(#why-ray-l)'}
                        strokeWidth="1.4"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
