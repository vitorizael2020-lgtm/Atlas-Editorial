import type { AffiliateBlock } from "@/lib/types";
import { isMonetizableUrl, withAmazonAssociateTag } from "@/lib/affiliate-links";
import { TrackedLink } from "@/components/TrackedLink";

function publicNote(note?: string) {
  if (!note) return "";
  if (/sustituir|aprobado|escalar trafico|escalar tráfico/i.test(note)) return "";
  return note;
}

export function AffiliateBox({
  items,
  blog,
  articleSlug,
}: {
  items: AffiliateBlock[];
  blog?: string;
  articleSlug?: string;
}) {
  // Only show links we can actually earn from. PcComponentes was rejected on
  // Awin, so its links must not appear under a "we may receive a commission"
  // heading. Same rule as buildBuyingOptions (see isMonetizableUrl).
  const monetizableItems = items.filter((item) => isMonetizableUrl(item.url));
  if (!monetizableItems.length) return null;

  const hasAmazonLink = monetizableItems.some((item) =>
    `${item.store} ${item.url}`.toLowerCase().includes("amazon"),
  );

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
          Comprar con contexto
        </p>
        <span className="inline-flex items-center rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
          Afiliados
        </span>
      </div>
      <p className="mb-4 text-sm leading-6 text-slate-600">
        Podemos recibir una comisión si compras desde estos enlaces. El precio
        final no cambia y la recomendación editorial no depende de esa comisión.
      </p>
      {hasAmazonLink ? (
        <p className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
          En calidad de Afiliado de Amazon, obtengo ingresos por las compras
          adscritas que cumplen los requisitos aplicables.
        </p>
      ) : null}
      <div className="grid gap-3">
        {monetizableItems.map((item) => {
          const note = publicNote(item.note);
          const href = withAmazonAssociateTag(item.url);

          return (
            <TrackedLink
              key={`${item.store}-${item.label}`}
              href={href}
              rel="nofollow sponsored noopener noreferrer"
              target="_blank"
              eventName="affiliate_click"
              eventParams={{
                blog,
                article_slug: articleSlug,
                store: item.store,
                product_name: item.label,
                link_position: "sidebar_affiliate_box",
                destination_url: href,
              }}
              className="group rounded-md border border-slate-200 bg-white p-4 transition hover:border-slate-400"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-950">{item.label}</p>
                  <p className="text-sm text-slate-600">{item.store}</p>
                </div>
                <span className="rounded-md bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white transition group-hover:bg-slate-700">
                  Ver
                </span>
              </div>
              {note ? <p className="mt-3 text-xs text-slate-600">{note}</p> : null}
            </TrackedLink>
          );
        })}
      </div>
    </section>
  );
}
