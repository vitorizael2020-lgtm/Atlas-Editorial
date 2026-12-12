import { siteConfig } from "@/lib/content";

const lastUpdated = "12 de diciembre de 2026";

export const metadata = {
  title: "Politica de Privacidad | La Mejor Eleccion",
  description:
    "Informacion sobre datos personales, cookies, publicidad, afiliados y derechos de privacidad de los usuarios.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600">
        Transparencia y datos
      </p>
      <h1 className="mt-3 text-4xl font-semibold">Politica de Privacidad</h1>
      <div className="mt-6 space-y-6 text-slate-700 leading-relaxed">
        <p>
          Esta Politica de Privacidad explica como <strong>{siteConfig.name}</strong>{" "}
          trata la informacion relacionada con los usuarios que visitan nuestros
          blogs, herramientas y paginas informativas. El sitio esta orientado
          principalmente a lectores en Espana y la Union Europea.
        </p>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm">
          <p>
            Contacto de privacidad:{" "}
            <a className="font-semibold text-slate-950 underline" href={`mailto:${siteConfig.contactEmail}`}>
              {siteConfig.contactEmail}
            </a>
          </p>
          <p className="mt-2">Ultima actualizacion: {lastUpdated}.</p>
        </div>

        <h2 className="text-2xl font-semibold text-slate-900">1. Responsable y alcance</h2>
        <p>
          El responsable editorial del sitio es {siteConfig.name}. Si necesitas
          ejercer derechos de privacidad, comunicar un error o solicitar
          informacion sobre el tratamiento de datos, puedes escribir al correo
          indicado arriba.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">2. Datos que podemos tratar</h2>
        <p>
          Podemos tratar datos tecnicos de navegacion, como direccion IP
          aproximada, tipo de navegador, dispositivo, paginas visitadas,
          fecha/hora de acceso y eventos agregados de uso. Si nos escribes por
          correo, trataremos la direccion de email y el contenido de tu mensaje
          para responderte.
        </p>
        <p>
          No vendemos bases de datos personales ni pedimos registro para leer
          los articulos. Si en el futuro se activa newsletter, cuenta de usuario
          o producto digital, se informara de forma separada antes de recoger
          datos adicionales.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">3. Cookies, analitica y publicidad</h2>
        <p>
          Este sitio puede usar cookies tecnicas necesarias para su
          funcionamiento, herramientas de analitica para medir visitas de forma
          agregada y tecnologias publicitarias como Google AdSense. Google y
          otros proveedores externos pueden usar
          cookies para servir anuncios, limitar frecuencia, medir rendimiento y,
          cuando exista consentimiento valido, personalizar publicidad.
        </p>
        <p>
          Si usamos productos publicitarios de Google, la politica debe explicar
          que terceros pueden colocar o leer cookies, usar balizas web,
          direcciones IP u otros identificadores como consecuencia de la
          publicacion de anuncios. Puedes consultar como Google usa datos en
          sitios y aplicaciones de partners en{" "}
          <a
            className="font-semibold text-slate-950 underline"
            href="https://www.google.com/policies/privacy/partners/"
            target="_blank"
            rel="noopener noreferrer"
          >
            esta pagina de Google
          </a>
          .
        </p>
        <p>
          Puedes gestionar la publicidad personalizada de Google desde{" "}
          <a
            className="font-semibold text-slate-950 underline"
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
          My Ad Center
          </a>
          . En Espana y el Espacio Economico Europeo, las cookies no necesarias
          deben depender del consentimiento correspondiente. En el Espacio
          Economico Europeo, Reino Unido y Suiza, las cookies de analitica,
          publicidad y afiliados solo se activan si aceptas en el banner de
          consentimiento; si rechazas o todavia no has elegido, permanecen
          desactivadas. Para ello el sitio usa una plataforma de
          consentimiento compatible con los requisitos de Google.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">4. Afiliados</h2>
        <p>
          Algunos articulos pueden incluir enlaces de afiliado hacia tiendas o
          servicios. Si compras desde esos enlaces, podemos recibir una comision
          sin coste adicional para ti. Esas plataformas pueden usar cookies o
          identificadores para atribuir la venta. La presencia de un enlace
          comercial no cambia nuestra obligacion editorial de explicar ventajas,
          limites y alternativas.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">5. Base juridica y conservacion</h2>
        <p>
          Tratamos datos sobre la base del interes legitimo en mantener el sitio
          seguro y medir su rendimiento, del consentimiento cuando se trate de
          cookies no necesarias o publicidad personalizada, y de la necesidad de
          responder solicitudes cuando el usuario contacta con nosotros.
        </p>
        <p>
          Conservamos los datos solo durante el tiempo necesario para la finalidad
          correspondiente: registros tecnicos por seguridad, datos agregados de
          analitica y comunicaciones mientras sean necesarias para gestionar la
          consulta o una posible incidencia.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">6. Tus derechos</h2>
        <p>
          Puedes solicitar acceso, rectificacion, supresion, oposicion,
          limitacion del tratamiento, portabilidad de tus datos y retirada del
          consentimiento cuando proceda. Tambien puedes presentar una reclamacion
          ante la Agencia Espanola de Proteccion de Datos si consideras que el
          tratamiento no se ajusta a la normativa aplicable.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">7. Menores y enlaces externos</h2>
        <p>
          El sitio no esta dirigido a menores de 14 anos. Nuestros articulos
          pueden enlazar a fuentes, tiendas, fabricantes o herramientas externas;
          esas webs tienen sus propias politicas de privacidad y condiciones.
        </p>

        <h2 className="text-2xl font-semibold text-slate-900">8. Cambios en esta politica</h2>
        <p>
          Podemos actualizar esta pagina para reflejar cambios legales, tecnicos
          o de monetizacion. La fecha visible de actualizacion indica la ultima
          revision editorial de esta politica.
        </p>
      </div>
    </div>
  );
}
