import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

const DEFAULT_VIEW = { x: 0, y: 0, k: 1 };

const ROLES = {
  changed: { label: "changed", dot: "#E6A23C" },
  hop1: { label: "1-hop", dot: "#38BDF8" },
  hop2: { label: "2-hop", dot: "#9B9B9B" },
  cycle: { label: "cycle", dot: "#FB7185" },
};

function baseName(path) {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}

function dirOf(path) {
  const idx = path.lastIndexOf("/");
  return idx === -1 ? "." : path.slice(0, idx);
}

function layoutFreeRoam(nodes, folderEdges, depEdges) {
  const n = nodes.length;
  if (!n) return { pos: new Map(), vb: { x: 0, y: 0, w: 800, h: 520 } };

  const goldenAngle = 2.399963229728653;
  const stepDist = 78;
  const pts = nodes.map((node, i) => {
    const r = i === 0 && n === 1 ? 0 : stepDist * Math.sqrt(i + 0.5);
    const a = i * goldenAngle;
    return { label: node.label, x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  const idxByLabel = new Map(pts.map((p, i) => [p.label, i]));

  const pullEdges = (edges, targetDist, strength) => {
    for (const [from, to] of edges) {
      const a = pts[idxByLabel.get(from)];
      const b = pts[idxByLabel.get(to)];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > targetDist) {
        const pull = (dist - targetDist) * strength;
        const px = (dx / dist) * pull;
        const py = (dy / dist) * pull;
        a.x += px;
        a.y += py;
        b.x -= px;
        b.y -= py;
      }
    }
  };

  const minDist = 96;
  for (let step = 0; step < 40; step++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pts[i].x - pts[j].x || (i % 2 ? 1 : -1);
        const dy = pts[i].y - pts[j].y || (j % 2 ? 1 : -1);
        const d = Math.hypot(dx, dy) || 0.1;
        if (d < minDist) {
          const push = ((minDist - d) / d) * 0.35;
          pts[i].x += dx * push;
          pts[i].y += dy * push;
          pts[j].x -= dx * push;
          pts[j].y -= dy * push;
        }
      }
    }
    pullEdges(folderEdges, 120, 0.04);
    pullEdges(depEdges, 150, 0.03);
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const pad = 90;
  const vb = {
    x: minX - pad,
    y: minY - pad,
    w: Math.max(520, maxX - minX + pad * 2),
    h: Math.max(360, maxY - minY + pad * 2),
  };
  return { pos: new Map(pts.map((p) => [p.label, { x: p.x, y: p.y }])), vb };
}

function curve(a, b) {
  const mx = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
}

export default function BlastGraph({ mode, blastRadius, cycles, folderMap }) {
  const [view, setView] = useState(DEFAULT_VIEW);
  const [positions, setPositions] = useState({});
  const [selected, setSelected] = useState(null);
  const dragRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    setSelected(null);
    setPositions({});
    setView(DEFAULT_VIEW);
  }, [mode, blastRadius]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const graph = useMemo(() => {
    if (!blastRadius) return null;
    const changed = blastRadius.changed_files || [];
    const hop1 = blastRadius.hop_1 || [];
    const hop2 = blastRadius.hop_2 || [];

    const roleMap = new Map();
    for (const f of hop2) roleMap.set(f, "hop2");
    for (const f of hop1) roleMap.set(f, "hop1");
    for (const f of changed) roleMap.set(f, "changed");

    const nodes = Array.from(roleMap, ([label, role]) => ({ label, role }));

    const byFolder = new Map();
    for (const { label } of nodes) {
      const dir = dirOf(label);
      if (!byFolder.has(dir)) byFolder.set(dir, []);
      byFolder.get(dir).push(label);
    }
    const folderEdges = [];
    for (const list of byFolder.values()) {
      for (let i = 1; i < list.length; i++) {
        folderEdges.push([list[i - 1], list[i]]);
      }
    }

    const edges = blastRadius.edges?.length
      ? blastRadius.edges
      : [
          ...changed.flatMap((c) => hop1.map((h) => [h, c])),
          ...(hop1.length ? hop2.map((h, i) => [h, hop1[i % hop1.length]]) : []),
        ];

    const cycleNodes = new Set();
    const cycleEdges = [];
    for (const cycle of cycles || []) {
      for (let i = 0; i < cycle.length; i++) {
        const a = cycle[i];
        const b = cycle[(i + 1) % cycle.length];
        cycleNodes.add(a);
        if (roleMap.has(a) && roleMap.has(b)) cycleEdges.push([a, b]);
      }
    }

    const { pos: basePos, vb } = layoutFreeRoam(nodes, folderEdges, edges);
    return {
      nodes,
      folderEdges,
      edges,
      cycleNodes,
      cycleEdges,
      basePos,
      vb,
      counts: { changed: changed.length, hop1: hop1.length, hop2: hop2.length },
    };
  }, [blastRadius, cycles]);

  if (mode === "folders") {
    if (!folderMap) {
      return (
        <div className="flex h-full items-center justify-center p-6 text-sm text-[#9B9B9B]">
          Open a repo folder to inspect its folder-level dependency map.
        </div>
      );
    }
    const folders = folderMap.folders || [];
    const edges = folderMap.edges || [];
    if (folders.length === 0) {
      return (
        <div className="flex h-full items-center justify-center p-6 text-sm text-[#9B9B9B]">
          No cross-folder imports detected in this repository.
        </div>
      );
    }
    return (
      <div className="flex h-full flex-col bg-[#191919]">
        <div className="flex items-center justify-between border-b border-[#2F2F2F] bg-[#202020] px-4 py-2 text-xs text-[#9B9B9B]">
          <span>
            Folders:{" "}
            <strong className="font-medium text-[#EBEBEB]">{folders.length}</strong>{" "}
            · Links:{" "}
            <strong className="font-medium text-[#EBEBEB]">{edges.length}</strong>
          </span>
          <span className="text-[11px]">Click a folder to filter its links</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {folders.map((f) => {
              const active = selected === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelected((cur) => (cur === f ? null : f))}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#E6A23C] ${
                    active
                      ? "bg-[#E6A23C]/20 text-[#E6A23C]"
                      : "bg-[#252525] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5">
            {edges
              .filter(([a, b]) => !selected || a === selected || b === selected)
              .map(([a, b], i) => (
                <div
                  key={`${a}-${b}-${i}`}
                  className="flex items-center gap-2 rounded-md bg-[#202020] px-3 py-1.5 font-mono text-xs text-[#EBEBEB]"
                >
                  <span className={selected === a ? "text-[#E6A23C]" : ""}>{a}</span>
                  <span className="text-[#9B9B9B]">→</span>
                  <span className={selected === b ? "text-[#E6A23C]" : ""}>{b}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  if (!graph) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-[#9B9B9B]">
        Select a run from the sidebar to inspect its 2-hop blast radius.
      </div>
    );
  }

  const getPos = (label) => positions[label] || graph.basePos.get(label);

  function getFitScale() {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return 1;
    return Math.min(rect.width / graph.vb.w, rect.height / graph.vb.h);
  }

  function zoomBy(factor) {
    setView((v) => ({
      ...v,
      k: Math.min(6, Math.max(0.35, Number((v.k * factor).toFixed(3)))),
    }));
  }

  function onWheel(e) {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.12 : 0.89);
  }

  function onCanvasMouseDown(e) {
    dragRef.current = {
      type: "pan",
      sx: e.clientX,
      sy: e.clientY,
      vx: view.x,
      vy: view.y,
      fit: getFitScale(),
      moved: false,
    };
  }

  function onNodeMouseDown(label, e) {
    e.stopPropagation();
    const pos = getPos(label);
    if (!pos) return;
    dragRef.current = {
      type: "node",
      label,
      sx: e.clientX,
      sy: e.clientY,
      nx: pos.x,
      ny: pos.y,
      fit: getFitScale(),
      moved: false,
    };
  }

  function onMouseMove(e) {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
    if (d.type === "pan") {
      setView((v) => ({ ...v, x: d.vx + dx / d.fit, y: d.vy + dy / d.fit }));
    } else {
      const s = d.fit * view.k;
      setPositions((prev) => ({
        ...prev,
        [d.label]: { x: d.nx + dx / s, y: d.ny + dy / s },
      }));
    }
  }

  function stopDrag() {
    dragRef.current = null;
  }

  function toggleNode(label) {
    setSelected((cur) => (cur === label ? null : label));
  }

  const isMoved =
    view.k !== 1 || view.x !== 0 || view.y !== 0 || Object.keys(positions).length > 0;

  return (
    <div className="flex h-full flex-col bg-[#191919]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2F2F2F] bg-[#202020] px-4 py-2 text-xs text-[#9B9B9B]">
        <div className="flex items-center gap-2.5">
          <span>
            Impacted:{" "}
            <strong className="font-medium text-[#EBEBEB]">
              {blastRadius.total_impacted}
            </strong>
            {blastRadius.truncated ? " (120 cap)" : ""}
            {blastRadius.graph_supported === false ? " (graph unsupported for file type)" : ""}
          </span>
          <div className="flex items-center rounded-md bg-[#2A2A2A]">
            <button
              type="button"
              onClick={() => zoomBy(0.85)}
              aria-label="Zoom out"
              className="rounded-l-md p-1 text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
            >
              <ZoomOut size={13} />
            </button>
            <span className="px-1.5 text-[11px] tabular-nums text-[#9B9B9B]">
              {Math.round(view.k * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.18)}
              aria-label="Zoom in"
              className="rounded-r-md p-1 text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
            >
              <ZoomIn size={13} />
            </button>
          </div>
          {isMoved && (
            <button
              type="button"
              onClick={() => {
                setView(DEFAULT_VIEW);
                setPositions({});
              }}
              aria-label="Reset layout and zoom"
              className="flex items-center gap-1 rounded-md bg-[#2A2A2A] px-2 py-1 text-[11px] text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
        </div>
        <div className="flex gap-3 text-[11px]">
          {Object.entries(ROLES).map(([key, cfg]) => {
            const count = graph.counts[key];
            return (
              <span key={key} className="flex items-center gap-1.5 text-[#EBEBEB]">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: cfg.dot }}
                />
                {cfg.label}
                {count !== undefined ? ` (${count})` : ""}
              </span>
            );
          })}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`${graph.vb.x} ${graph.vb.y} ${graph.vb.w} ${graph.vb.h}`}
        onWheel={onWheel}
        onMouseDown={onCanvasMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        onClick={() => {
          if (!dragRef.current?.moved) setSelected(null);
        }}
        className="h-full w-full flex-1 cursor-grab select-none active:cursor-grabbing"
      >
        <g transform={`translate(${view.x}, ${view.y}) scale(${view.k})`}>
          {[
            { list: graph.folderEdges, key: "f", stroke: "#6E5AA8", hot: "#6E5AA8", op: 0.28, hotOp: 0.75, w: 1, hotW: 1.5 },
            { list: graph.edges, key: "e", stroke: "#9B9B9B", hot: ROLES.changed.dot, op: 0.48, hotOp: 0.9, w: 1.2, hotW: 1.8 },
            { list: graph.cycleEdges, key: "c", stroke: ROLES.cycle.dot, hot: ROLES.cycle.dot, op: 1, hotOp: 1, w: 2, hotW: 2 },
          ].flatMap(({ list, key, stroke, hot: hotColor, op, hotOp, w, hotW }) =>
            list.map(([from, to], i) => {
              const a = getPos(from);
              const b = getPos(to);
              if (!a || !b) return null;
              const isHot = selected && (selected === from || selected === to);
              return (
                <path
                  key={`${key}-${i}`}
                  d={curve(a, b)}
                  fill="none"
                  stroke={isHot ? hotColor : stroke}
                  strokeOpacity={key === "c" ? 1 : selected ? (isHot ? hotOp : 0.08) : op}
                  strokeWidth={isHot ? hotW : w}
                />
              );
            })
          )}

          {graph.nodes.map(({ label, role }) => {
            const pos = getPos(label);
            if (!pos) return null;
            const active = selected === label;
            const inCycle = graph.cycleNodes.has(label);
            const cfg = ROLES[role];
            const r = role === "changed" ? 7 : 5.5;
            return (
              <g
                key={label}
                role="button"
                tabIndex={0}
                aria-label={label}
                className="cursor-grab focus:outline-none active:cursor-grabbing"
                onMouseDown={(e) => onNodeMouseDown(label, e)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!dragRef.current?.moved) toggleNode(label);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleNode(label);
                  }
                }}
              >
                <title>{label}</title>
                <circle cx={pos.x} cy={pos.y} r={16} fill="transparent" />
                {(active || inCycle) && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 4}
                    fill="none"
                    stroke={active ? ROLES.changed.dot : ROLES.cycle.dot}
                    strokeWidth={1.5}
                    strokeOpacity={0.85}
                  />
                )}
                <circle cx={pos.x} cy={pos.y} r={r} fill={cfg.dot} />
                <text
                  x={pos.x}
                  y={pos.y + r + 13}
                  textAnchor="middle"
                  fill={active ? "#FFFFFF" : "#D4D4D4"}
                  fontSize="10"
                  fontFamily="ui-monospace, Consolas, monospace"
                >
                  {baseName(label).slice(0, 22)}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
