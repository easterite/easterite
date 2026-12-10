export default function PrivacyPage() {
  return (
    <section className="animate-fade-up mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
        Privacy Policy
      </h1>
      <p className="mt-2 text-[18px] text-(--ink-muted)">Effective date: December 8, 2026</p>

      <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">1. Scope</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            This Privacy Policy explains how Easterite handles information across the Easterite CLI, MCP server, optional desktop viewer, and the Easterite website.
          </p>
        </div>

        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">2. Information we do not collect</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            Easterite does not collect telemetry, analytics, crash reports, account credentials, or personal data from the CLI, MCP server, or desktop viewer.
          </p>
        </div>

        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">3. Local processing and receipts</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            All file scanning, import graph analysis, duplicate checks, and secret checks run locally on your machine. Each <code className="font-mono text-zinc-200">audit_changes</code> run writes a receipt to <code className="font-mono text-zinc-200">.easterite/runs.jsonl</code> in your repository with flagged secrets masked. You control this file and can delete it at any time.
          </p>
        </div>

        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">4. Website and hosting</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            The Easterite website is a static site hosted on Cloudflare Pages and does not use cookies or third-party tracking scripts. Standard HTTP request logs (such as IP address and user agent) may be processed by Cloudflare to serve pages and protect against abuse.
          </p>
        </div>

        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">5. Third-party links</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            Our site links to external services such as GitHub for source code, releases, and install scripts. Those services are governed by their own privacy policies.
          </p>
        </div>

        <div className="py-6">
          <h2 className="text-[20px] font-bold text-(--ink-strong)">6. Changes and contact</h2>
          <p className="mt-2 text-[18px] leading-relaxed text-zinc-400">
            If we update this policy, we will revise the effective date above. For privacy questions, open an issue on the Easterite GitHub repository.
          </p>
        </div>
      </div>
    </section>
  );
}
