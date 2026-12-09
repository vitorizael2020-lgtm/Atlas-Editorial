import { siteConfig } from "@/lib/content";

const lastUpdated = "14 de mayo de 2026";

export const metadata = {
  title: "Politica Editorial y Afiliados | La Mejor Eleccion",
  description:
    "Criterios editoriales, fuentes, afiliados y correcciones.",
};

const qualityRules = [
  "Cada articulo publicado debe tener fuente externa o referencia verificable.",
  "Los articulos publicados deben superar un minimo interno de 700 palabras.",
  "Los temas de compra deben aportar contexto local para Espana.",
  "Los titulares no deben prometer mas de lo que entrega el articulo.",
];

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600">
        Metodo editorial
      </p>
      <h1 className="mt-3 text-4xl font-semibold">Politica Editorial y Afiliados</h1>
      <div className="mt-6 space-y-6 text-slate-700 leading-relaxed">
        <p>
          En <strong>{siteConfig.name}</strong> publicamos guias, comparativas,
          noticias practicas y herramientas para lectores en Espana. Nuestro
          objetivo es ayudar a decidir mejor, no llenar paginas con ruido o
          traducciones literales.
        </p>
        <p className="text-sm text-slate-600">Ultima actualizacion: {lastUpdated}.</p>

        <h2 className="text-2xl font-semibold text-slate-900">1. Como elegimos temas</h2>
        <p>
          Priorizamos temas con utilidad clara: ahorro, compra informada,
          productividad, coste real, comparacion de alternativas o cambios que
          puedan afectar al lector. Las tendencias y fuentes externas se usan
          como senales, pero el articulo final debe aportar contexto propio para
          Espana.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">2. Herramientas editoriales</h2>
        <p>
          Usamos herramientas de apoyo para detectar oportunidades, estructurar
          borradores, comparar criterios y revisar claridad. Ninguna herramienta
          debe inventar precios, especificaciones, fechas, ayudas, autonomia ni
          afirmaciones tecnicas. Cuando un dato no esta respaldado, el articulo
          debe explicarlo como estimacion, criterio o punto pendiente.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">3. Controles de publicacion</h2>
        <p>
          El flujo editorial no debe publicar sin controles. Revisamos utilidad,
          claridad, riesgo factual, riesgo de clickbait, presencia de fuentes,
          contexto local y calidad general. Si un articulo no supera el umbral,
          se reescribe o se retira de publicacion.
        </p>
        <ul className="grid gap-3">
          {qualityRules.map((rule) => (
            <li key={rule} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              {rule}
            </li>
          ))}
        </ul>

        <h2 className="text-2xl font-semibold text-slate-900">4. Fuentes y actualizaciones</h2>
        <p>
          Enlazamos fuentes externas, medios especializados, paginas oficiales,
          tiendas o fabricantes cuando ayudan a verificar el contenido. Las
          paginas de compra y tecnologia pueden cambiar rapido; por eso mostramos
          fecha de publicacion y fecha de actualizacion en cada articulo.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">5. Afiliados y publicidad</h2>
        <p>
          Podemos monetizar con Google AdSense, afiliados y enlaces comerciales.
          Si compras desde un enlace afiliado, podemos recibir una comision sin
          coste adicional para ti. Esa comision no debe decidir por si sola que
          productos aparecen ni como se valoran.
        </p>
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          En calidad de Afiliado de Amazon, obtengo ingresos por las compras
          adscritas que cumplen los requisitos aplicables. En cada bloque de
          compra tambien indicamos cuando un enlace puede ser remunerado.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">6. Correcciones</h2>
        <p>
          Si encuentras un error, dato desactualizado, enlace roto o fuente que
          no corresponde, escribe a{" "}
          <a className="font-semibold text-slate-950 underline" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          . Revisaremos la incidencia y actualizaremos el articulo cuando
          proceda.
        </p>
      </div>
    </div>
  );
}
