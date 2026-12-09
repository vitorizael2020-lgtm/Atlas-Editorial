import { AdSenseUnit } from "@/components/AdSenseUnit";
import { getAdSenseClientId, getAdSenseSlot, type AdSensePlacement } from "@/lib/adsense";

export function AdSlot({
  label = "Publicidad",
  placement,
  className,
}: {
  label?: string;
  placement?: AdSensePlacement;
  className?: string;
}) {
  const clientId = getAdSenseClientId();
  const slot = getAdSenseSlot(placement);

  if (clientId && slot) {
    return (
      <AdSenseUnit
        clientId={clientId}
        slot={slot}
        label={label}
        format={placement === "inArticle" ? "fluid" : "auto"}
        className={className}
      />
    );
  }

  if (process.env.NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS !== "true") return null;

  return (
    <aside
      className={`rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600 ${
        className ?? ""
      }`}
    >
      <p className="font-semibold text-slate-700">{label}</p>
      <p className="mt-1 leading-5">
        Auto Ads esta activo. Para usar este bloque manual, crea un bloque de
        anuncios en AdSense y configura la variable de slot correspondiente.
      </p>
    </aside>
  );
}
