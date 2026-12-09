import { siteConfig } from "@/lib/content";

export const metadata = {
  title: "Contacto | La Mejor Eleccion",
  description:
    "Contacto editorial, privacidad, correcciones, afiliados y consultas comerciales.",
};

const contactReasons = [
  "Correcciones de articulos, precios o fuentes.",
  "Consultas de privacidad o derechos de datos.",
  "Avisos sobre enlaces rotos, imagenes o errores tecnicos.",
  "Propuestas comerciales compatibles con nuestra politica editorial.",
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600">
        Contacto editorial
      </p>
      <h1 className="mt-3 text-4xl font-semibold">Contacto</h1>
      <div className="mt-6 space-y-6 text-slate-700 leading-relaxed">
        <p>
          Puedes contactar con <strong>{siteConfig.name}</strong> para
          correcciones, privacidad, avisos tecnicos, colaboraciones o consultas
          relacionadas con nuestros articulos.
        </p>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">Email principal</h2>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-3 inline-block text-lg font-semibold text-slate-950 underline"
          >
            {siteConfig.contactEmail}
          </a>
          <p className="mt-4 text-sm text-slate-600">
            Este es el canal oficial para consultas editoriales, privacidad,
            correcciones y asuntos comerciales compatibles con nuestra politica
            editorial.
          </p>
        </div>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900">Para que puedes escribirnos</h2>
          <ul className="mt-4 grid gap-3">
            {contactReasons.map((reason) => (
              <li key={reason} className="rounded-xl border border-slate-200 bg-white p-4">
                {reason}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900">Como ayudarnos a corregir rapido</h2>
          <p>
            Incluye la URL del articulo, una descripcion breve del problema y,
            cuando sea posible, una fuente que permita verificar la correccion.
            Para asuntos de privacidad, usa el asunto "Privacidad". Para errores
            de precio o enlaces afiliados, usa el asunto "Correccion editorial".
          </p>
        </section>

        <p className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
          Tiempo orientativo de respuesta: 24 a 72 horas laborables. En periodos
          de alta carga editorial podemos tardar mas, pero las incidencias de
          privacidad y errores graves tienen prioridad.
        </p>
      </div>
    </div>
  );
}
