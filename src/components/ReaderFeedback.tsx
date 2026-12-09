import Link from "next/link";

export function ReaderFeedback() {
  return (
    <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
        Participación del lector
      </p>
      <h2 className="mt-2 text-xl font-semibold text-slate-950">
        ¿Has visto un error o falta algún dato?
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Revisamos correcciones, avisos de precios y sugerencias editoriales. Si
        una información necesita actualización, indícanos la fuente y la
        revisaremos antes de cambiar el artículo.
      </p>
      <Link
        href="/contacto"
        className="mt-5 inline-flex rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:border-slate-500"
      >
        Enviar corrección
      </Link>
    </section>
  );
}
