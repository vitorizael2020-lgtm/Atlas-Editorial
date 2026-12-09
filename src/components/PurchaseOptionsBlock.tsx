import Image from "next/image";
import type { ProductPick } from "@/lib/types";
import { withAmazonAssociateTag } from "@/lib/affiliate-links";
import { TrackedLink } from "@/components/TrackedLink";

export function PurchaseOptionsBlock({
  items,
  accent,
  blog,
  articleSlug,
}: {
  items: ProductPick[];
  accent: string;
  blog?: string;
  articleSlug?: string;
}) {
  if (!items.length) return null;

  const hasAmazonLink = items.some((item) =>
    `${item.store} ${item.url}`.toLowerCase().includes("amazon"),
  );
  const hasImages = items.some((item) => Boolean(item.image));

  return (
    <section
      className="my-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      style={{ borderTop: `4px solid ${accent}` }}
    >
      <div className="border-b border-slate-200 bg-slate-950 px-5 py-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
              Seleccion de compra
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              Precios y tiendas para revisar ahora
            </h2>
          </div>
          <span className="rounded-md border border-white/15 px-2.5 py-1 text-xs font-semibold text-white/70">
            Enlaces afiliados
          </span>
        </div>
      </div>

      <div className="grid divide-y divide-slate-200">
        {items.map((item, index) => {
          const href = withAmazonAssociateTag(item.url);

          return (
          <TrackedLink
              key={`${item.store}-${item.name}`}
              href={href}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              events={[
                {
                  name: "affiliate_click",
                  params: {
                    blog,
                    article_slug: articleSlug,
                    store: item.store,
                    product_name: item.name,
                    link_position: `purchase_options_${index + 1}`,
                    destination_url: href,
                  },
                },
                {
                  name: "purchase_option_click",
                  params: {
                    blog,
                    article_slug: articleSlug,
                    store: item.store,
                    product_name: item.name,
                    link_position: `purchase_options_${index + 1}`,
                    destination_url: href,
                  },
                },
              ]}
              className={
                hasImages
                  ? "group grid gap-4 p-4 transition hover:bg-slate-50 sm:grid-cols-[92px_minmax(0,1fr)_132px]"
                  : "group grid gap-4 p-4 transition hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_132px]"
              }
            >
            {hasImages ? (
              <div className="relative h-24 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:h-20 sm:w-20">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-50 px-2 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    {item.store}
                  </div>
                )}
              </div>
            ) : null}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="break-words text-base font-semibold leading-snug text-slate-950">
                  {item.name}
                </p>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-600">
                  {item.store}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.bestFor}</p>
              <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                {item.pros.slice(0, 1).map((pro) => (
                  <span key={pro} className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-800">
                    + {pro}
                  </span>
                ))}
                {item.cons.slice(0, 1).map((con) => (
                  <span key={con} className="rounded-md bg-rose-50 px-2.5 py-1 text-rose-800">
                    - {con}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:grid sm:content-center sm:justify-items-end">
              <span className="text-lg font-semibold text-slate-950 sm:text-right">
                {item.price}
              </span>
              <span className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-slate-700">
                Ver precio
              </span>
            </div>
            </TrackedLink>
          );
        })}
      </div>
      <p className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs leading-5 text-slate-600">
        Los enlaces llevan a busquedas o fichas de tienda para comprobar precio actual.
        No mostramos precio cerrado si puede cambiar por vendedor, envio o disponibilidad.
      </p>
      {hasAmazonLink ? (
        <p className="border-t border-slate-200 bg-white px-5 py-3 text-xs leading-5 text-slate-500">
          En calidad de Afiliado de Amazon, obtenemos ingresos por las compras
          adscritas que cumplen los requisitos aplicables.
        </p>
      ) : null}
    </section>
  );
}
