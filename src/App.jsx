import { useCallback, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import {
  ChevronDown,
  ChevronRight,
  FolderOpen,
  PanelLeft,
  PanelRight,
  RefreshCw,
  X,
} from "lucide-react";
import BlastGraph from "./BlastGraph.jsx";

function loadPref(key, fallback) {
  try {
    const raw = localStorage.getItem(`easterite.${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function savePref(key, val) {
  try {
    localStorage.setItem(`easterite.${key}`, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function formatTime(unix) {
  if (!unix) return "Unknown";
  return new Date(unix * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function repoName(path) {
  const parts = path.replace(/\\/g, "/").replace(/\/+$/, "").split("/");
  return parts[parts.length - 1] || path;
}

function issueCount(run) {
  return (
    (run.secrets?.length || 0) +
    (run.cycles?.length || 0) +
    (run.duplicates?.length || 0) +
    (run.blast_radius?.unresolved?.length || 0)
  );
}

export default function App() {
  const [repoPath, setRepoPath] = useState(() => loadPref("repoPath", ""));
  const [recentRepos, setRecentRepos] = useState(() => loadPref("recentRepos", []));
  const [runs, setRuns] = useState([]);
  const [folderMap, setFolderMap] = useState(null);
  const [viewMode, setViewMode] = useState("impact");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [leftW, setLeftW] = useState(() => loadPref("leftW2", 220));
  const [rightW, setRightW] = useState(() => loadPref("rightW", 340));
  const [showSidebar, setShowSidebar] = useState(() => loadPref("showSidebar", true));
  const [showIssues, setShowIssues] = useState(() => loadPref("showIssues", true));
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [copiedIssue, setCopiedIssue] = useState("");

  const fetchRuns = useCallback(async (target, showLoader = false) => {
    if (!target) return;
    if (showLoader) setLoading(true);
    try {
      const data = await invoke("read_runs", { repoPath: target });
      setRuns((prev) =>
        prev.length === data.length && prev[0]?.timestamp_unix === data[0]?.timestamp_unix
          ? prev
          : data
      );
      setError("");
      setRecentRepos((prev) =>
        prev.includes(target) ? prev : [target, ...prev].slice(0, 8)
      );
    } catch (err) {
      setError(String(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  const fetchFolderMap = useCallback(async (target) => {
    if (!target) {
      setFolderMap(null);
      return;
    }
    try {
      const map = await invoke("read_folder_map", { repoPath: target });
      setFolderMap(map);
    } catch {
      setFolderMap(null);
    }
  }, []);

  useEffect(() => {
    savePref("repoPath", repoPath);
    if (!repoPath) {
      setRuns([]);
      setFolderMap(null);
      setError("");
      return;
    }
    fetchRuns(repoPath, true);
    const id = setInterval(() => fetchRuns(repoPath, false), 1500);
    return () => clearInterval(id);
  }, [repoPath, fetchRuns]);

  useEffect(() => {
    if (viewMode === "folders" && repoPath) {
      fetchFolderMap(repoPath);
    }
  }, [viewMode, repoPath, fetchFolderMap]);

  useEffect(() => {
    if (!confirmRemove) return;
    const onKey = (e) => {
      if (e.key === "Escape") setConfirmRemove(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmRemove]);

  useEffect(() => savePref("recentRepos", recentRepos), [recentRepos]);
  useEffect(() => savePref("leftW2", leftW), [leftW]);
  useEffect(() => savePref("rightW", rightW), [rightW]);
  useEffect(() => savePref("showSidebar", showSidebar), [showSidebar]);
  useEffect(() => savePref("showIssues", showIssues), [showIssues]);

  async function pickFolder() {
    const chosen = await open({ directory: true, multiple: false });
    if (typeof chosen === "string") {
      setSelectedIdx(0);
      setRepoPath(chosen);
    }
  }

  function selectRepo(path) {
    setSelectedIdx(0);
    setRepoPath(path);
  }

  function confirmDeleteRepo() {
    if (!confirmRemove) return;
    const next = recentRepos.filter((p) => p !== confirmRemove);
    setRecentRepos(next);
    if (repoPath === confirmRemove) {
      setSelectedIdx(0);
      setRepoPath(next[0] || "");
    }
    setConfirmRemove(null);
  }

  function copyIssueText(text) {
    navigator.clipboard?.writeText(text);
    setCopiedIssue(text);
    setTimeout(() => setCopiedIssue(""), 1200);
  }

  function startResize(side, e) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = side === "left" ? leftW : rightW;
    const onMove = (ev) => {
      const delta = side === "left" ? ev.clientX - startX : startX - ev.clientX;
      const clamped = Math.min(520, Math.max(150, startW + delta));
      if (side === "left") setLeftW(clamped);
      else setRightW(clamped);
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  const active = runs[selectedIdx] || null;
  const activeIssues = active ? issueCount(active) : 0;

  return (
    <div className="flex h-screen flex-col bg-[#191919] text-[#EBEBEB]">
      <header className="flex items-center gap-2 border-b border-[#2F2F2F] bg-[#202020] px-3.5 py-2">
        <button
          type="button"
          onClick={() => setShowSidebar((v) => !v)}
          aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
          title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          className="rounded-md bg-[#2A2A2A] p-1.5 text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
        >
          <PanelLeft size={14} />
        </button>
        <span className="text-sm font-semibold tracking-tight text-[#EBEBEB]">
          Easterite
        </span>
        <input
          value={repoPath}
          onChange={(e) => {
            setSelectedIdx(0);
            setRepoPath(e.target.value);
          }}
          placeholder="Paste repo path or click Open Folder..."
          aria-label="Repository path"
          className="flex-1 rounded-md border border-[#2F2F2F] bg-[#191919] px-2.5 py-1.5 font-mono text-xs text-[#EBEBEB] placeholder-[#9B9B9B]/60 focus:border-[#E6A23C] focus:outline-none"
        />
        <button
          type="button"
          onClick={pickFolder}
          className="flex items-center gap-1.5 rounded-md bg-[#2A2A2A] px-3 py-1.5 text-xs font-medium text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
        >
          <FolderOpen size={13} />
          Open Folder
        </button>
        <button
          type="button"
          onClick={() => {
            fetchRuns(repoPath, true);
            if (viewMode === "folders") fetchFolderMap(repoPath);
          }}
          disabled={!repoPath || loading}
          aria-label="Refresh"
          title="Refresh"
          className="rounded-md bg-[#2A2A2A] p-1.5 text-[#EBEBEB] hover:bg-[#353535] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
        <div className="flex rounded-md bg-[#191919] p-0.5 text-xs">
          {[
            { id: "impact", label: "Impact" },
            { id: "folders", label: "Folders" },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              className={`rounded px-2.5 py-1 focus-visible:outline-2 focus-visible:outline-[#E6A23C] ${
                viewMode === id
                  ? "bg-[#2C2C2C] font-medium text-[#EBEBEB]"
                  : "text-[#9B9B9B] hover:text-[#EBEBEB]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowIssues((v) => !v)}
          aria-label={showIssues ? "Hide issues panel" : "Show issues panel"}
          className="flex items-center gap-1.5 rounded-md bg-[#2A2A2A] px-2.5 py-1.5 text-xs text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
        >
          <PanelRight size={14} />
          {showIssues ? "Issues" : `Issues (${activeIssues})`}
        </button>
      </header>

      {error && (
        <div className="flex items-center justify-between border-b border-[#FB7185]/30 bg-[#FB7185]/10 px-4 py-1.5 text-xs text-[#FB7185]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchRuns(repoPath, true)}
            className="rounded-md bg-[#FB7185]/15 px-2 py-0.5 text-[11px] hover:bg-[#FB7185]/25 focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
          >
            Retry
          </button>
        </div>
      )}

      {!repoPath ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="text-base font-semibold text-[#EBEBEB]">
            No workspace open
          </h1>
          <p className="max-w-md text-xs leading-relaxed text-[#9B9B9B]">
            Open any local repository folder to inspect its AI audit receipts in{" "}
            <code className="font-mono text-[#EBEBEB]">.easterite/runs.jsonl</code>,
            2-hop blast radius, and folder dependencies.
          </p>
          <button
            type="button"
            onClick={pickFolder}
            className="flex items-center gap-1.5 rounded-md bg-[#E6A23C] px-4 py-2 text-xs font-semibold text-[#191919] hover:bg-[#EDA949] focus-visible:outline-2 focus-visible:outline-[#EBEBEB]"
          >
            <FolderOpen size={14} />
            Open Folder
          </button>
        </main>
      ) : (
        <main className="flex min-h-0 flex-1">
          {/* Panel 1: Custom Notion-style Sidebar (Repos + Runs) */}
          {showSidebar && (
            <>
              <section
                style={{ width: leftW }}
                className="flex shrink-0 flex-col overflow-y-auto border-r border-[#2F2F2F] bg-[#202020] p-2"
              >
                {recentRepos.length > 0 && (
                  <div className="mb-3 border-b border-[#2F2F2F] pb-2.5">
                    <div className="px-2 py-1 text-[11px] font-medium text-[#9B9B9B]">
                      Workspaces
                    </div>
                    <div className="space-y-1">
                      {recentRepos.map((p) => {
                        const activeRepo = p === repoPath;
                        return (
                          <div
                            key={p}
                            className={`group flex h-8 items-center justify-between rounded-md px-2.5 text-xs ${
                              activeRepo
                                ? "bg-[#2C2C2C] text-[#EBEBEB]"
                                : "text-[#9B9B9B] hover:bg-[#262626] hover:text-[#EBEBEB]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => selectRepo(p)}
                              title={p}
                              className="min-w-0 flex-1 truncate text-left font-medium focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
                            >
                              {repoName(p)}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmRemove(p);
                              }}
                              aria-label={`Remove ${repoName(p)}`}
                              className="ml-1 rounded p-1 text-[#9B9B9B] opacity-0 transition-opacity hover:bg-[#383838] hover:text-[#EBEBEB] group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="px-2 py-1 text-[11px] font-medium text-[#9B9B9B]">
                  Runs ({runs.length})
                </div>
                {loading && runs.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-[#9B9B9B]">Loading runs...</p>
                ) : runs.length === 0 ? (
                  <p className="px-2 py-2 text-xs leading-relaxed text-[#9B9B9B]">
                    No .easterite/runs.jsonl yet. Run audit_changes from your AI
                    agent to log the first check.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {runs.map((run, idx) => {
                      const issues = issueCount(run);
                      const changed = run.blast_radius?.changed_files?.length || 0;
                      const isSelected = idx === selectedIdx;
                      return (
                        <button
                          key={`${run.timestamp_unix}-${idx}`}
                          type="button"
                          onClick={() => setSelectedIdx(idx)}
                          className={`w-full rounded-md px-2.5 py-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#E6A23C] ${
                            isSelected ? "bg-[#2C2C2C]" : "hover:bg-[#262626]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate font-medium text-[#EBEBEB]">
                              {formatTime(run.timestamp_unix)}
                            </span>
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                                issues > 0
                                  ? "bg-[#FB7185]/15 text-[#FB7185]"
                                  : "bg-[#6EE7B7]/15 text-[#6EE7B7]"
                              }`}
                            >
                              {issues}
                            </span>
                          </div>
                          {run.summary && (
                            <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#EBEBEB]/85">
                              {run.summary}
                            </div>
                          )}
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#9B9B9B]">
                            {run.agent && (
                              <span className="rounded bg-[#191919] px-1 py-0.2 text-[10px] text-[#E6A23C]">
                                {run.agent}
                              </span>
                            )}
                            <span>
                              {changed}f · {run.duration_ms}ms
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <div
                onMouseDown={(e) => startResize("left", e)}
                role="separator"
                aria-orientation="vertical"
                className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-[#3A3A3A]"
              />
            </>
          )}

          {/* Panel 2: Impact Graph or Folder Map */}
          <section className="min-w-0 flex-1">
            <BlastGraph
              mode={viewMode}
              blastRadius={active?.blast_radius}
              cycles={active?.cycles}
              folderMap={folderMap}
            />
          </section>

          {/* Panel 3: Flagged Issues */}
          {showIssues && (
            <>
              <div
                onMouseDown={(e) => startResize("right", e)}
                role="separator"
                aria-orientation="vertical"
                className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-[#3A3A3A]"
              />
              <section
                style={{ width: rightW }}
                className="shrink-0 overflow-y-auto border-l border-[#2F2F2F] bg-[#202020] p-3 text-xs"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <h2 className="font-medium text-[#9B9B9B]">
                    Flagged Issues{" "}
                    {copiedIssue && (
                      <span className="ml-1.5 text-[11px] text-[#E6A23C]">
                        Copied
                      </span>
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowIssues(false)}
                    aria-label="Hide Flagged Issues"
                    className="rounded p-1 text-[#9B9B9B] hover:bg-[#2A2A2A] hover:text-[#EBEBEB] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
                  >
                    <X size={13} />
                  </button>
                </div>
                {!active ? (
                  <p className="text-[#9B9B9B]">No run selected.</p>
                ) : (
                  <div className="space-y-2.5">
                    <IssueGroup
                      title="Secrets (masked)"
                      items={active.secrets}
                      alert
                      onCopy={(s) => `${s.file}:${s.line}`}
                      onSelect={copyIssueText}
                      render={(s) => (
                        <div>
                          <span className="font-mono text-[#FB7185]">
                            {s.masked_preview}
                          </span>{" "}
                          <span className="font-mono text-[#9B9B9B]">
                            {s.file}:{s.line} (H={s.entropy})
                          </span>
                        </div>
                      )}
                    />
                    <IssueGroup
                      title="Circular Imports"
                      items={active.cycles}
                      alert
                      onCopy={(c) => c.join(" -> ")}
                      onSelect={copyIssueText}
                      render={(c) => (
                        <div className="font-mono text-[#FB7185]">
                          {c.join(" -> ")}
                        </div>
                      )}
                    />
                    <IssueGroup
                      title="Near-Duplicates"
                      items={active.duplicates}
                      onCopy={(d) => `${d.file_a}:${d.start_a}-${d.end_a}`}
                      onSelect={copyIssueText}
                      render={(d) => (
                        <div className="font-mono text-[#EBEBEB]">
                          {d.file_a}:{d.start_a}-{d.end_a} ↔ {d.file_b}:
                          {d.start_b}-{d.end_b} ({Math.round(d.similarity * 100)}
                          %)
                        </div>
                      )}
                    />
                    <IssueGroup
                      title="Unresolved Imports"
                      items={active.blast_radius?.unresolved}
                      onCopy={(u) => `${u.file} -> ${u.spec} (${u.reason})`}
                      onSelect={copyIssueText}
                      render={(u) => (
                        <div className="text-[#9B9B9B]">
                          <span className="font-mono text-[#EBEBEB]">{u.file}</span>{" "}
                          → <code className="font-mono">{u.spec}</code> ({u.reason})
                        </div>
                      )}
                    />
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      )}

      {confirmRemove && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmRemove(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#2F2F2F] bg-[#202020] p-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold text-[#EBEBEB]">
              Remove workspace?
            </h3>
            <p className="mt-1.5 break-all text-[#9B9B9B]">
              Remove{" "}
              <strong className="text-[#EBEBEB]">
                {repoName(confirmRemove)}
              </strong>{" "}
              from the Workspaces list? (Files on disk are not deleted.)
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                className="rounded-md bg-[#2A2A2A] px-3 py-1.5 text-[#EBEBEB] hover:bg-[#353535] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteRepo}
                className="rounded-md bg-[#FB7185] px-3 py-1.5 font-medium text-[#191919] hover:bg-[#FDA4AF] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function IssueGroup({ title, items, alert = false, onCopy, onSelect, render }) {
  const list = items || [];
  const [open, setOpen] = useState(list.length > 0);

  useEffect(() => {
    setOpen(list.length > 0);
  }, [list.length]);

  return (
    <div className="rounded-md bg-[#262626] p-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-0.5 text-left font-medium text-[#EBEBEB] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
      >
        <span className="flex items-center gap-1">
          {open ? (
            <ChevronDown size={13} className="text-[#9B9B9B]" />
          ) : (
            <ChevronRight size={13} className="text-[#9B9B9B]" />
          )}
          {title}
        </span>
        <span
          className={`tabular-nums ${
            list.length > 0 && alert ? "text-[#FB7185]" : "text-[#9B9B9B]"
          }`}
        >
          {list.length}
        </span>
      </button>
      {open && list.length > 0 && (
        <ul className="mt-2 space-y-1 border-t border-[#333333] pt-2">
          {list.map((item, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(onCopy(item))}
                title="Click to copy"
                className="w-full rounded px-1.5 py-1 text-left break-all hover:bg-[#2F2F2F] focus-visible:outline-2 focus-visible:outline-[#E6A23C]"
              >
                {render(item)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
