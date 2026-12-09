"use client";

import { useMemo, useState, useTransition } from "react";
import type { Blog, BlogMetric } from "@/lib/types";

export function MetricsPanel({
  blogs,
  initialMetrics,
}: {
  blogs: Blog[];
  initialMetrics: BlogMetric[];
}) {
  const [metrics, setMetrics] = useState(initialMetrics);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const ranking = useMemo(() => {
    return blogs
      .map((blog) => {
        const blogMetrics = metrics.filter((metric) => metric.blog === blog.slug);
        const totals = blogMetrics.reduce(
          (acc, metric) => ({
            impressions: acc.impressions + metric.impressions,
            clicks: acc.clicks + metric.clicks,
            revenue: acc.revenue + metric.affiliateRevenue + metric.adsenseRevenue,
          }),
          { impressions: 0, clicks: 0, revenue: 0 },
        );
        const ctr = totals.impressions ? (totals.clicks / totals.impressions) * 100 : 0;
        return { blog, ...totals, ctr };
      })
      .sort((a, b) => b.revenue + b.clicks - (a.revenue + a.clicks));
  }, [blogs, metrics]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      blog: String(form.get("blog")),
      week: String(form.get("week")),
      impressions: Number(form.get("impressions")),
      clicks: Number(form.get("clicks")),
      affiliateRevenue: Number(form.get("affiliateRevenue")),
      adsenseRevenue: Number(form.get("adsenseRevenue")),
      decision: String(form.get("decision")),
    };
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Erro ao salvar metricas.");
        return;
      }
      setMetrics((current) => [
        data.metric,
        ...current.filter(
          (item) => !(item.blog === data.metric.blog && item.week === data.metric.week),
        ),
      ]);
      setMessage("Metricas salvas.");
    });
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
      <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold">Metricas semanais</h2>
        <div className="mt-5 grid gap-3">
          <select name="blog" className="rounded-xl border border-slate-300 p-3">
            {blogs.map((blog) => (
              <option key={blog.slug} value={blog.slug}>
                {blog.name}
              </option>
            ))}
          </select>
          <input
            name="week"
            type="date"
            className="rounded-xl border border-slate-300 p-3"
            defaultValue={new Date().toISOString().slice(0, 10)}
          />
          <input name="impressions" type="number" placeholder="Impressoes" className="rounded-xl border border-slate-300 p-3" />
          <input name="clicks" type="number" placeholder="Cliques" className="rounded-xl border border-slate-300 p-3" />
          <input name="affiliateRevenue" type="number" placeholder="Receita afiliado" className="rounded-xl border border-slate-300 p-3" />
          <input name="adsenseRevenue" type="number" placeholder="Receita AdSense" className="rounded-xl border border-slate-300 p-3" />
          <select name="decision" className="rounded-xl border border-slate-300 p-3">
            <option value="keep">Manter</option>
            <option value="scale">Escalar</option>
            <option value="pause">Pausar</option>
          </select>
          <button disabled={isPending} className="rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white">
            Salvar metricas
          </button>
          {message ? <p className="text-sm text-slate-600">{message}</p> : null}
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold">Ranking de escala</h2>
        <div className="mt-5 grid gap-3">
          {ranking.map((item) => (
            <div key={item.blog.slug} className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{item.blog.name}</h3>
                <span className="font-mono">{item.revenue.toFixed(2)} EUR</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {item.impressions} impressoes · {item.clicks} cliques · CTR{" "}
                {item.ctr.toFixed(2)}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
