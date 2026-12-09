import {
  ElectricCarCostTool,
  FreelanceRateTool,
  LaptopChecklistTool,
  PromptGeneratorTool,
  SsdPriceTool,
} from "@/components/tools/CalculatorTools";

export const metadata = {
  title: "Herramientas utiles",
  description:
    "Calculadoras y generadores practicos para tecnologia, trabajo y movilidad electrica.",
};

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,#eef2ff_0%,#ffffff_48%,#ecfeff_100%)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <div className="mb-5 h-1.5 w-24 rounded-full bg-slate-950" />
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
              Utilidades
            </p>
            <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              Herramientas utiles para decidir con numeros.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
              Calculadoras y pequenos generadores para comparar costes, revisar
              una compra o preparar una tarea con menos friccion.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
              Valor editorial
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Estas paginas ayudan a que el sitio no sea solo una lista de articulos:
              aportan utilidad real, interaccion y motivos para guardar la web.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8">
        <FreelanceRateTool />
        <SsdPriceTool />
        <ElectricCarCostTool />
        <LaptopChecklistTool />
        <PromptGeneratorTool />
      </div>
    </div>
  );
}
