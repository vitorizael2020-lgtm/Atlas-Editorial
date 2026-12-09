import { siteConfig } from "@/lib/content";

const lastUpdated = "14 de mayo de 2026";

export const metadata = {
  title: "Terminos de Uso | La Mejor Eleccion",
  description:
    "Condiciones de uso, responsabilidad editorial, afiliados, publicidad y uso permitido del contenido.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600">
        Condiciones del sitio
      </p>
      <h1 className="mt-3 text-4xl font-semibold">Terminos de Uso</h1>
      <div className="mt-6 space-y-6 text-slate-700 leading-relaxed">
        <p>
          Al acceder a <strong>{siteConfig.name}</strong> aceptas estas
          condiciones. Si no estas de acuerdo, puedes dejar de usar el sitio.
          Ultima actualizacion: {lastUpdated}.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">1. Finalidad informativa</h2>
        <p>
          Publicamos guias, comparativas, noticias practicas y herramientas
          sencillas sobre tecnologia, inteligencia artificial, ofertas y movilidad
          electrica. El contenido se ofrece con fines informativos y no sustituye
          asesoramiento profesional, legal, fiscal, financiero, tecnico o de
          seguridad vial.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">2. Precios, ofertas y disponibilidad</h2>
        <p>
          Los precios, promociones, disponibilidad, especificaciones y condiciones
          de tiendas pueden cambiar sin previo aviso. Aunque intentamos revisar
          los articulos, debes comprobar siempre el precio final, gastos de envio,
          garantia, vendedor y condiciones de devolucion antes de comprar.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">3. Afiliados y publicidad</h2>
        <p>
          El sitio puede financiarse con publicidad grafica, Google AdSense,
          programas de afiliados y enlaces comerciales. Si haces clic en un
          enlace afiliado y compras, podemos recibir una comision sin coste
          adicional para ti.
        </p>
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          En calidad de Afiliado de Amazon, obtengo ingresos por las compras
          adscritas que cumplen los requisitos aplicables. Tambien podemos
          obtener ingresos mediante otros programas de afiliados. La existencia
          de una comision no garantiza que un producto sea recomendado; la
          decision editorial debe basarse en utilidad, precio, contexto y
          fuentes disponibles.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">4. Uso de IA y revision editorial</h2>
        <p>
          Podemos usar sistemas de inteligencia artificial para detectar temas,
          organizar borradores, comparar informacion y revisar calidad editorial.
          El sistema aplica controles de fuentes, longitud minima, contexto local
          para Espana, riesgo factual y riesgo de clickbait. Tambien realizamos
          revisiones manuales por muestreo, en paginas principales y cuando se
          detectan incidencias.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">5. Enlaces externos</h2>
        <p>
          Los enlaces a fuentes, tiendas, fabricantes o herramientas externas se
          ofrecen para ampliar informacion o facilitar comparacion. No controlamos
          el contenido, disponibilidad, seguridad ni politicas de esas webs.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">6. Propiedad intelectual</h2>
        <p>
          Los textos, estructura, diseno, seleccion editorial y materiales propios
          del sitio estan protegidos. No se permite copiar, republicar o explotar
          nuestro contenido de forma automatizada o comercial sin autorizacion,
          salvo usos permitidos por la ley como cita breve con enlace y atribucion.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">7. Uso permitido</h2>
        <p>
          No debes intentar vulnerar la seguridad del sitio, extraer datos de
          forma abusiva, enviar spam, suplantar identidades ni usar nuestros
          contenidos para actividades ilegales o que perjudiquen a terceros.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">8. Correcciones</h2>
        <p>
          Si detectas un error, precio caducado, fuente incorrecta o informacion
          que deba actualizarse, puedes escribir a{" "}
          <a className="font-semibold text-slate-950 underline" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          . Revisaremos la incidencia y, si procede, actualizaremos el contenido.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">9. Legislacion aplicable</h2>
        <p>
          Estas condiciones se interpretan conforme a la legislacion espanola,
          sin perjuicio de las normas imperativas que puedan proteger al usuario
          en su lugar de residencia.
        </p>
      </div>
    </div>
  );
}
