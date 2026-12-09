import type { getSystemStatus } from "@/lib/system-status";

type Status = Awaited<ReturnType<typeof getSystemStatus>>;

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function SystemStatusPanel({ status }: { status: Status }) {
  const envItems = [
    ["NEXT_PUBLIC_SITE_URL", status.env.siteUrl],
    ["OPENAI_API_KEY", status.env.openai],
    ["CRON_SECRET", status.env.cronSecret],
    ["ADMIN_SECRET", status.env.adminSecret],
    ["DATABASE_URL", status.env.database],
  ] as const;

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Prontidao de producao</h2>
          <p className="mt-2 text-sm text-slate-600">
            Storage atual: <span className="font-semibold">{status.storage}</span>
          </p>
        </div>
        <span
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            status.readyForProduction
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {status.readyForProduction ? "Pronto para producao" : "Faltam configuracoes"}
        </span>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-5">
        {envItems.map(([name, ok]) => (
          <div key={name} className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-600">{name}</p>
            <p className={`mt-2 font-semibold ${ok ? "text-emerald-700" : "text-red-700"}`}>
              {ok ? "OK" : "Pendente"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-5">
        {[
          ["Blogs", status.blogs],
          ["Artigos", status.articles],
          ["Publicados", status.published],
          ["Quarentena", status.quarantine],
          ["Runs", status.automationRuns],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-600">{label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {status.warnings.length ? (
        <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Pendencias</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {status.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {status.generatedImageStorage ? (
        <div className="mt-5 rounded-xl border border-slate-200 p-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="font-semibold text-slate-950">Supabase: imagens geradas</h3>
              <p className="mt-1 text-sm text-slate-600">
                Maior risco de armazenamento: imagens IA salvas no Postgres.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                status.generatedImageStorage.overLimit
                  ? "bg-amber-100 text-amber-900"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {status.generatedImageStorage.overLimit ? "Compactar" : "OK"}
            </span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            {[
              ["Imagens", status.generatedImageStorage.count],
              ["Dados", formatBytes(status.generatedImageStorage.dataBytes)],
              ["Tabela", formatBytes(status.generatedImageStorage.tableBytes)],
              ["Limite", formatBytes(status.generatedImageStorage.maxBytes)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-600">{label}</p>
                <p className="mt-1 font-mono text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-slate-200 p-4">
        <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="font-semibold text-slate-950">Monetizacao editorial</h3>
            <p className="mt-1 text-sm text-slate-600">
              Artigos com intencao de compra que ainda precisam de blocos de produto
              explicitos.
            </p>
          </div>
          <span className="rounded-full bg-slate-950 px-3 py-1 text-sm font-semibold text-white">
            {status.monetization.missingExplicitProductPicks} pendentes
          </span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {[
            ["Intencao compra", status.monetization.purchaseIntent],
            ["Com product picks", status.monetization.withExplicitProductPicks],
            ["Com afiliados", status.monetization.withAffiliateLinks],
            ["Opcoes geradas", status.monetization.withGeneratedBuyingOptions],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">{label}</p>
              <p className="mt-1 font-mono text-xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-2 text-sm">
          {status.monetization.topProductPickCandidates.slice(0, 5).map((article) => (
            <div key={`${article.blog}-${article.slug}`} className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-950">{article.title}</p>
              <p className="mt-1 text-xs text-slate-600">
                {article.blog} · score {article.score} · {article.wordCount} palavras
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
