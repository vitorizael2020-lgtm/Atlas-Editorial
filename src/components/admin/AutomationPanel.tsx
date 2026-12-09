"use client";

import { useState, useTransition } from "react";
import type { AutomationRun, AutomationState, SourceSignal } from "@/lib/types";

export function AutomationPanel({
  initialLog,
  initialState,
  opportunities,
}: {
  initialLog: AutomationRun[];
  initialState: AutomationState;
  opportunities: SourceSignal[];
}) {
  const [log, setLog] = useState(initialLog);
  const [state, setState] = useState(initialState);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function runAutomation() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/automation/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxPerRun: 3, respectDailyLimits: true }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Erro ao executar automacao.");
        return;
      }
      setLog((current) => [data.run, ...current]);
      setState(data.state);
      setMessage(
        `Run ${data.run.id}: ${data.run.published} publicados, ${data.run.quarantined} em quarentena.`,
      );
    });
  }

  function resetQuota() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/automation/state", { method: "DELETE" });
      const data = await response.json();
      if (data.ok) {
        setState(data.state);
        setMessage("Cota diaria resetada.");
      }
    });
  }

  function runAudit() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/maintenance/audit", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Erro na auditoria.");
        return;
      }
      setMessage(
        `Auditoria: ${data.published} publicados, ${data.quarantine} em quarentena. ${data.changes.length} alteracoes.`,
      );
    });
  }

  function backfillMonetization(target: string | string[] = "chollostech") {
    setMessage("");
    const isAll = target === "all" || (Array.isArray(target) && target.length > 1);
    startTransition(async () => {
      const response = await fetch("/api/maintenance/monetization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Array.isArray(target)
            ? { blogs: target, max: 20 }
            : target === "all"
              ? { blogs: "all", max: 20 }
              : { blog: target, max: 20 },
        ),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Erro ao preparar monetizacao.");
        return;
      }
      const scope = isAll ? `${(data.blogs ?? []).join(", ")}` : (Array.isArray(target) ? target[0] : target);
      setMessage(`Monetizacao [${scope}]: ${data.updated} artigos receberam product picks.`);
    });
  }

  function compactGeneratedImages() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/maintenance/generated-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keepLatest: 60, minKeep: 20, targetMaxMb: 160 }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "Erro ao compactar imagens geradas.");
        return;
      }
      const freedMb = (Number(data.freedBytes ?? 0) / 1024 / 1024).toFixed(1);
      setMessage(`Imagens: ${data.removed} removidas, ${freedMb} MB liberados.`);
    });
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
      <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white">
        <h2 className="text-2xl font-semibold">Automacao editorial</h2>
        <p className="mt-2 text-sm text-slate-300">
          Executa coleta de oportunidades, writer IA, revisor IA e publicacao
          automatica quando aprovado.
        </p>
        <button
          onClick={runAutomation}
          disabled={isPending}
          className="mt-5 w-full rounded-xl bg-white px-4 py-3 font-semibold text-slate-950 disabled:opacity-60"
        >
          {isPending ? "Executando..." : "Executar automacao agora"}
        </button>
        <button
          onClick={resetQuota}
          disabled={isPending}
          className="mt-3 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold disabled:opacity-60"
        >
          Resetar cota diaria
        </button>
        <button
          onClick={runAudit}
          disabled={isPending}
          className="mt-3 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold disabled:opacity-60"
        >
          Auditar conteudo existente
        </button>
        <div className="mt-3 grid gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
            Preparar monetizacao
          </p>
          <button
            onClick={() => backfillMonetization("all")}
            disabled={isPending}
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-semibold disabled:opacity-60"
          >
            Todos los blogs
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => backfillMonetization("chollostech")}
              disabled={isPending}
              className="rounded-xl border border-white/20 px-2 py-2 text-xs font-semibold disabled:opacity-60"
            >
              ChollosTech
            </button>
            <button
              onClick={() => backfillMonetization("ia-facil")}
              disabled={isPending}
              className="rounded-xl border border-white/20 px-2 py-2 text-xs font-semibold disabled:opacity-60"
            >
              IA Facil
            </button>
            <button
              onClick={() => backfillMonetization("coche-electrico")}
              disabled={isPending}
              className="rounded-xl border border-white/20 px-2 py-2 text-xs font-semibold disabled:opacity-60"
            >
              Coche Electrico
            </button>
          </div>
        </div>
        <button
          onClick={compactGeneratedImages}
          disabled={isPending}
          className="mt-3 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold disabled:opacity-60"
        >
          Compactar imagens geradas
        </button>
        {message ? (
          <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm">{message}</p>
        ) : null}

        <div className="mt-5 rounded-xl bg-white/10 p-4">
          <p className="text-sm font-semibold">Cotas de hoje: {state.date}</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-200">
            {["chollostech", "ia-facil", "coche-electrico"].map((blog) => (
              <div key={blog} className="flex justify-between">
                <span>{blog}</span>
                <span className="font-mono">{state.counts[blog] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold">Oportunidades de hoje</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {opportunities.slice(0, 8).map((item) => (
              <div key={item.id} className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-semibold text-slate-950">{item.title}</h3>
                  <span className="font-mono text-sm font-semibold">{item.score}</span>
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  {item.blog} · {item.publisher}
                </p>
                <p className="mt-2 text-sm text-slate-600">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold">Log de automacao</h2>
          <div className="mt-5 grid gap-3">
            {log.slice(0, 8).map((run) => (
              <div key={run.id} className="rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono font-semibold">{run.id}</span>
                  <span>{run.mode}</span>
                </div>
                <p className="mt-2 text-slate-600">
                  Criados {run.created}, publicados {run.published}, quarentena{" "}
                  {run.quarantined}
                </p>
                {run.errors.length ? (
                  <p className="mt-2 text-red-700">{run.errors.join(" ")}</p>
                ) : null}
              </div>
            ))}
            {!log.length ? (
              <p className="text-sm text-slate-600">Nenhuma execucao registrada ainda.</p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
