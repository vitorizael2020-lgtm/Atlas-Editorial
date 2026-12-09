import Link from "next/link";
import { blogs, siteConfig } from "@/lib/content";

export const metadata = {
  title: "Sobre Nosotros | La Mejor Eleccion",
  description:
    "Quienes somos, que publicamos y como financiamos nuestras guias.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600">
        Sobre el proyecto
      </p>
      <h1 className="mt-3 text-4xl font-semibold">Sobre Nosotros</h1>
      <div className="mt-6 space-y-6 text-slate-700 leading-relaxed">
        <p>
          <strong>{siteConfig.name}</strong> es una red editorial digital para
          lectores en Espana. Publicamos contenido practico sobre tecnologia,
          ofertas, inteligencia artificial y movilidad electrica con un enfoque
          simple: explicar que conviene revisar antes de decidir.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">Que publicamos</h2>
        <div className="grid gap-4">
          {blogs.map((blog) => (
            <Link
              key={blog.slug}
              href={`/${blog.slug}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-400"
            >
              <h3 className="font-semibold text-slate-950">{blog.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{blog.description}</p>
            </Link>
          ))}
        </div>

        <h2 className="text-2xl font-semibold text-slate-900">Como trabajamos</h2>
        <p>
          Combinamos seguimiento de fuentes, comparacion de datos, criterio
          editorial y revisiones internas. Las reglas son simples: no publicar
          sin fuentes, no inventar datos, explicar el contexto local y corregir
          cuando una informacion queda desactualizada.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">Como se financia</h2>
        <p>
          El sitio puede financiarse con publicidad, enlaces de afiliado y futuros
          productos digitales. Si un articulo incluye enlaces comerciales, lo
          indicamos de forma visible. Nuestro objetivo es que la monetizacion no
          sustituya el criterio editorial: una recomendacion debe tener sentido
          para el lector.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">Transparencia</h2>
        <p>
          Puedes consultar nuestra{" "}
          <Link className="font-semibold text-slate-950 underline" href="/politica-editorial">
            politica editorial
          </Link>
          , la{" "}
          <Link className="font-semibold text-slate-950 underline" href="/privacidad">
            politica de privacidad
          </Link>{" "}
          y la pagina de{" "}
          <Link className="font-semibold text-slate-950 underline" href="/contacto">
            contacto
          </Link>{" "}
          para pedir correcciones o comunicar incidencias.
        </p>
      </div>
    </div>
  );
}
