export default function ChangelogPage() {
  return (
    <section className="animate-fade-up mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
        Changelog
      </h1>
      <p className="mt-2 text-[18px] text-(--ink-muted)">Release history for Easterite.</p>

      <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
        <article className="py-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] font-bold text-(--ink-strong)">v0.1.0: Initial release</h2>
            <span className="font-mono text-sm text-(--ink-muted)">2026-12-08</span>
          </div>
          <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[18px] leading-relaxed text-zinc-400">
            <li>
              Added stdio MCP server (<code className="font-mono text-zinc-200">easterite --mcp</code>) with{' '}
              <code className="font-mono text-zinc-200">audit_changes</code> saving receipts to{' '}
              <code className="font-mono text-zinc-200">.easterite/runs.jsonl</code>.
            </li>
            <li>
              Added high-entropy secret detection with masked previews, circular import checks, near-duplicate block detection (&ge; 80% token-shingle similarity), and 2-hop blast-radius mapping.
            </li>
            <li>
              Added <code className="font-mono text-zinc-200">easterite init --yes</code> setup for Antigravity/Gemini, Claude Code, Codex CLI, Cursor, and Windsurf, plus{' '}
              <code className="font-mono text-zinc-200">/easterite</code>,{' '}
              <code className="font-mono text-zinc-200">/easterite-audit</code>, and{' '}
              <code className="font-mono text-zinc-200">/easterite-reset</code> skills.
            </li>
            <li>Added Tauri desktop viewer with run history sidebar, interactive Impact graph, and Folder map.</li>
            <li>Added cross-platform GitHub Actions CI and release workflows under Apache-2.0.</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
