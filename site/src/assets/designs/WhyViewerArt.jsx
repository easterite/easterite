import { FolderOpen, PanelRight, RotateCcw, RefreshCw } from 'lucide-react';

const NODES = [
  { id: 'index.html', label: 'index.html', x: 105, y: 68, color: '#e5993e' },
  { id: 'Footer.jsx', label: 'Footer.jsx', x: 225, y: 62, color: '#e5993e' },
  { id: 'Section.jsx', label: 'Section.jsx', x: 75, y: 142, color: '#e5993e' },
  { id: 'LandingPage.jsx', label: 'LandingPage.jsx', x: 182, y: 136, color: '#e5993e' },
  { id: 'App.jsx', label: 'App.jsx', x: 142, y: 205, color: '#38bdf8' },
  { id: 'main.jsx', label: 'main.jsx', x: 230, y: 215, color: '#71717a' },
];

const EDGES = [
  ['Section.jsx', 'LandingPage.jsx'],
  ['LandingPage.jsx', 'App.jsx'],
  ['Footer.jsx', 'App.jsx'],
  ['App.jsx', 'main.jsx'],
  ['index.html', 'main.jsx'],
];

const NODE_MAP = Object.fromEntries(NODES.map((n) => [n.id, n]));

const RUNS = [
  { time: '1:50 PM', meta: '5f · 21ms', issues: 0, active: true },
  { time: '1:12 PM', meta: '2f · 18ms', issues: 0 },
  { time: '12:58 PM', meta: '1f · 14ms', issues: 0 },
];

const ISSUES = [
  'Secrets (masked)',
  'Circular Imports',
  'Near-Duplicates',
  'Unresolved Imports',
];

export default function WhyViewerArt() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden p-3 pb-14 text-[10px] text-zinc-300 sm:p-4 sm:pb-20"
    >
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121214]">
        {/* App Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#18181b] px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <img src="./easterite.svg" alt="" className="h-3 w-3 shrink-0" />
            <span className="text-[10px] font-semibold text-zinc-100">Easterite</span>
            <span className="hidden truncate rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400 sm:inline-block">
              ~/website
            </span>
          </div>

          <div className="flex items-center gap-1 text-[9px]">
            <span className="hidden items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-zinc-300 sm:inline-flex">
              <FolderOpen className="h-2.5 w-2.5" />
              <span>Open</span>
            </span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-white/10 bg-white/[0.04] text-zinc-400">
              <RefreshCw className="h-2.5 w-2.5" />
            </span>
            <div className="inline-flex overflow-hidden rounded border border-white/10 bg-black/30">
              <span className="bg-white/10 px-1.5 py-0.5 font-medium text-zinc-100">Impact</span>
              <span className="px-1.5 py-0.5 text-zinc-400">Folders</span>
            </div>
            <span className="hidden items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-zinc-300 sm:inline-flex">
              <PanelRight className="h-2.5 w-2.5" />
              <span>Issues</span>
            </span>
          </div>
        </div>

        {/* 3-Pane Body */}
        <div className="grid flex-1 overflow-hidden sm:grid-cols-[106px_1fr] lg:grid-cols-[106px_1fr_132px]">
          {/* Left Runs Sidebar */}
          <aside className="hidden flex-col border-r border-white/10 bg-[#141417] p-2 sm:flex">
            <div className="text-[9px] text-zinc-500">Workspaces</div>
            <div className="mt-1 rounded border border-white/10 bg-white/[0.06] px-1.5 py-1 text-[10px] font-medium text-zinc-100">
              website
            </div>

            <div className="mt-2.5 text-[9px] text-zinc-500">Runs (3)</div>
            <div className="mt-1 space-y-1">
              {RUNS.map((run) => (
                <div
                  key={run.time}
                  className={`rounded border px-1.5 py-1 ${run.active
                    ? 'border-white/15 bg-white/[0.07]'
                    : 'border-white/5 bg-white/[0.02]'
                    }`}
                >
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="font-medium text-zinc-200">{run.time}</span>
                    <span className="rounded bg-emerald-500/20 px-1 text-[8px] font-semibold text-emerald-400">
                      {run.issues}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[8px] text-zinc-500">{run.meta}</div>
                </div>
              ))}
            </div>
          </aside>

          {/* Center Impact Graph */}
          <div className="flex flex-col bg-[#0a0a0c]">
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/5 px-2.5 py-1.5 text-[9px] text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span>Impacted: 2</span>
                <span className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-zinc-300">
                  <RotateCcw className="h-2 w-2" />
                  <span>Reset</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-[8px]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e5993e]" /> changed (4)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" /> 1-hop (1)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#71717a]" /> 2-hop (1)
                </span>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center p-2">
              <svg viewBox="0 0 320 260" className="h-full max-h-[300px] w-full">
                {EDGES.map(([fromId, toId]) => {
                  const a = NODE_MAP[fromId];
                  const b = NODE_MAP[toId];
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 - 16;
                  return (
                    <path
                      key={`${fromId}-${toId}`}
                      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                      fill="none"
                      stroke="rgba(161, 161, 170, 0.35)"
                      strokeWidth="1"
                    />
                  );
                })}
                {NODES.map((node) => (
                  <g key={node.id}>
                    <circle cx={node.x} cy={node.y} r="5" fill={node.color} />
                    <text
                      x={node.x}
                      y={node.y + 15}
                      textAnchor="middle"
                      fill="#a1a1aa"
                      fontSize="8"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Right Flagged Issues */}
          <aside className="hidden flex-col border-l border-white/10 bg-[#141417] p-2 lg:flex">
            <div className="mb-1.5 text-[9px] font-medium text-zinc-300">Flagged Issues</div>
            <div className="space-y-1">
              {ISSUES.map((label) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded border border-white/10 bg-white/[0.03] px-1.5 py-1 text-[9px] text-zinc-300"
                >
                  <span className="truncate">&gt; {label}</span>
                  <span className="text-zinc-500">0</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
