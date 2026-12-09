export function SummaryBox({ summary }: { summary: string }) {
  if (!summary) return null;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
        Resumen
      </h2>
      <p className="mt-3 text-lg leading-8 text-slate-800">{summary}</p>
    </section>
  );
}
