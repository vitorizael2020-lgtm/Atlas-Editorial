import Image from "next/image";
import { withAmazonAssociateTag } from "@/lib/affiliate-links";
import { TrackedLink } from "@/components/TrackedLink";

export interface ComparisonItem {
  name: string;
  price?: string;
  pros: string[];
  cons: string[];
  features: string[];
  link?: string;
  image?: string;
  store?: string;
}

export function ComparisonTable({
  items,
  blog,
  articleSlug,
}: {
  items: ComparisonItem[];
  blog?: string;
  articleSlug?: string;
}) {
  if (!items || items.length === 0) return null;
  const hasImages = items.some((item) => Boolean(item.image));

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="grid divide-y divide-slate-200 md:hidden">
        {items.map((item, index) => {
          const href = item.link ? withAmazonAssociateTag(item.link) : "";
          const store = item.store ?? item.features.find((feature) => feature.startsWith("Tienda:"))?.replace("Tienda:", "").trim();

          return (
          <div
            key={`${item.name}-mobile-${index}`}
            className={hasImages ? "grid grid-cols-[72px_minmax(0,1fr)] gap-3 p-3" : "grid gap-3 p-3"}
          >
            {hasImages ? (
              item.image ? (
                <div className="relative h-16 w-16 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                  <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-1 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  {store}
                </div>
              )
            ) : null}
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold leading-snug text-slate-950">
                {item.name}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{item.features[0]}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-950">{item.price}</span>
                {item.link ? (
                  <TrackedLink
                    href={href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    events={[
                      {
                        name: "affiliate_click",
                        params: {
                          blog,
                          article_slug: articleSlug,
                          store,
                          product_name: item.name,
                          link_position: `comparison_table_${index + 1}`,
                          destination_url: href,
                        },
                      },
                      {
                        name: "purchase_option_click",
                        params: {
                          blog,
                          article_slug: articleSlug,
                          store,
                          product_name: item.name,
                          link_position: `comparison_table_${index + 1}`,
                          destination_url: href,
                        },
                      },
                    ]}
                    className="rounded-md bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Ver
                  </TrackedLink>
                ) : null}
              </div>
            </div>
          </div>
          );
        })}
      </div>

      <div className="hidden md:block">
        <table className="w-full table-fixed text-left text-[13px]">
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[24%]" />
            <col className="w-[24%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-3 py-3 font-semibold text-slate-950">Modelo</th>
              <th className="px-3 py-3 font-semibold text-slate-950">Lo positivo</th>
              <th className="px-3 py-3 font-semibold text-slate-950">A revisar</th>
              <th className="px-3 py-3 text-right font-semibold text-slate-950">Precio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((item, index) => {
              const href = item.link ? withAmazonAssociateTag(item.link) : "";
              const store = item.store ?? item.features.find((feature) => feature.startsWith("Tienda:"))?.replace("Tienda:", "").trim();

              return (
              <tr key={`${item.name}-${index}`} className="transition-colors hover:bg-slate-50">
                <td className="px-3 py-3 align-top">
                  <div className="flex min-w-0 gap-3">
                    {hasImages ? (
                      item.image ? (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-1 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                          {store}
                        </div>
                      )
                    ) : null}
                    <div className="min-w-0">
                      <p className="break-words font-semibold leading-snug text-slate-950">
                        {item.name}
                      </p>
                      <ul className="mt-1 space-y-0.5 text-[11px] leading-4 text-slate-600">
                        {item.features.slice(0, 2).map((feature) => (
                          <li key={feature} className="break-words">
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 align-top">
                  <ul className="space-y-1 leading-5 text-slate-700">
                    {item.pros.slice(0, 2).map((pro) => (
                      <li key={pro} className="flex gap-1">
                        <span className="font-semibold text-emerald-700">+</span>
                        <span className="break-words">{pro}</span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-3 py-3 align-top">
                  <ul className="space-y-1 leading-5 text-slate-700">
                    {item.cons.slice(0, 2).map((con) => (
                      <li key={con} className="flex gap-1">
                        <span className="font-semibold text-rose-700">-</span>
                        <span className="break-words">{con}</span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="px-3 py-3 align-top text-right">
                  {item.price ? (
                    <p className="mb-2 text-sm font-semibold leading-tight text-slate-950">
                      {item.price}
                    </p>
                  ) : null}
                  {item.link ? (
                    <TrackedLink
                      href={href}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      events={[
                        {
                          name: "affiliate_click",
                          params: {
                            blog,
                            article_slug: articleSlug,
                            store,
                            product_name: item.name,
                            link_position: `comparison_table_${index + 1}`,
                            destination_url: href,
                          },
                        },
                        {
                          name: "purchase_option_click",
                          params: {
                            blog,
                            article_slug: articleSlug,
                            store,
                            product_name: item.name,
                            link_position: `comparison_table_${index + 1}`,
                            destination_url: href,
                          },
                        },
                      ]}
                      className="inline-flex rounded-md bg-slate-950 px-3 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-slate-700"
                    >
                      Ver
                    </TrackedLink>
                  ) : null}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
