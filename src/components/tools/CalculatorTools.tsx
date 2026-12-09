"use client";

import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

function NumberInput({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-slate-700">
      {label}
      <div className="flex overflow-hidden rounded-md border border-slate-300 bg-slate-50 shadow-inner">
        <input
          className="focus-ring w-full px-3 py-2.5 outline-none"
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        {suffix ? (
          <span className="border-l border-slate-200 bg-white px-3 py-2.5 text-slate-600">
            {suffix}
          </span>
        ) : null}
      </div>
    </label>
  );
}

function ToolShell({
  toolId,
  eyebrow,
  title,
  description,
  children,
}: {
  toolId: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const tracked = useRef(false);

  function trackToolUse() {
    if (tracked.current) return;
    tracked.current = true;
    trackEvent("tool_used", {
      tool_id: toolId,
      tool_name: title,
    });
  }

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      onClickCapture={trackToolUse}
      onFocusCapture={trackToolUse}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
        {title}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        {description}
      </p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function ResultBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-900 bg-slate-950 p-4 text-white shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-semibold">{value}</p>
    </div>
  );
}

export function FreelanceRateTool() {
  const [monthlyGoal, setMonthlyGoal] = useState(2500);
  const [weeklyHours, setWeeklyHours] = useState(25);
  const [costs, setCosts] = useState(250);

  const hourlyRate = useMemo(() => {
    const monthlyHours = Math.max(1, weeklyHours * 4.33);
    return (monthlyGoal + costs) / monthlyHours;
  }, [monthlyGoal, weeklyHours, costs]);

  return (
    <ToolShell
      toolId="freelance_rate"
      eyebrow="Trabajo"
      title="Calculadora de valor/hora freelance"
      description="Estima una tarifa mínima usando meta mensual, horas facturables y costes."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <NumberInput label="Meta mensual" value={monthlyGoal} onChange={setMonthlyGoal} suffix="EUR" />
        <NumberInput label="Horas/semana facturables" value={weeklyHours} onChange={setWeeklyHours} suffix="h" />
        <NumberInput label="Costes mensuales" value={costs} onChange={setCosts} suffix="EUR" />
      </div>
      <div className="mt-5">
        <ResultBox label="Tarifa orientativa" value={`${hourlyRate.toFixed(2)} EUR/h`} />
      </div>
    </ToolShell>
  );
}

export function SsdPriceTool() {
  const [price, setPrice] = useState(89);
  const [capacity, setCapacity] = useState(1000);
  const pricePerGb = price / Math.max(1, capacity);

  return (
    <ToolShell
      toolId="ssd_price_per_gb"
      eyebrow="Compras tech"
      title="Comparador de precio por GB para SSD"
      description="Convierte precio y capacidad en una métrica sencilla para comparar discos."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <NumberInput label="Precio" value={price} onChange={setPrice} suffix="EUR" />
        <NumberInput label="Capacidad" value={capacity} onChange={setCapacity} suffix="GB" />
      </div>
      <div className="mt-5">
        <ResultBox label="Coste por GB" value={`${pricePerGb.toFixed(3)} EUR/GB`} />
      </div>
    </ToolShell>
  );
}

export function ElectricCarCostTool() {
  const [kwh, setKwh] = useState(15);
  const [electricity, setElectricity] = useState(0.18);
  const [gasConsumption, setGasConsumption] = useState(6.5);
  const [gasPrice, setGasPrice] = useState(1.65);

  const electricCost = kwh * electricity;
  const gasCost = gasConsumption * gasPrice;

  return (
    <ToolShell
      toolId="ev_vs_gas_cost"
      eyebrow="Movilidad"
      title="Coste eléctrico vs gasolina"
      description="Calcula el coste estimado cada 100 km para comparar coche eléctrico y gasolina."
    >
      <div className="grid gap-4 md:grid-cols-4">
        <NumberInput label="Consumo EV" value={kwh} onChange={setKwh} suffix="kWh/100" />
        <NumberInput label="Precio kWh" value={electricity} onChange={setElectricity} suffix="EUR" />
        <NumberInput label="Consumo gasolina" value={gasConsumption} onChange={setGasConsumption} suffix="L/100" />
        <NumberInput label="Precio litro" value={gasPrice} onChange={setGasPrice} suffix="EUR" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <ResultBox label="Eléctrico" value={`${electricCost.toFixed(2)} EUR/100 km`} />
        <ResultBox label="Gasolina" value={`${gasCost.toFixed(2)} EUR/100 km`} />
      </div>
    </ToolShell>
  );
}

export function PromptGeneratorTool() {
  const [goal, setGoal] = useState("estudiar inglés 30 minutos al día");
  const prompt = `Actúa como tutor práctico. Convierte este objetivo en un plan de 7 días con pasos diarios, recursos gratuitos, una prueba corta y errores comunes: ${goal}`;

  return (
    <ToolShell
      toolId="prompt_generator"
      eyebrow="IA práctica"
      title="Generador de prompt de estudio o trabajo"
      description="Transforma un objetivo simple en una instrucción más clara para usar con ChatGPT, Gemini u otra IA."
    >
      <textarea
        className="focus-ring min-h-24 w-full rounded-md border border-slate-300 bg-slate-50 p-3 outline-none"
        value={goal}
        onChange={(event) => setGoal(event.target.value)}
      />
      <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-100">
        {prompt}
      </pre>
    </ToolShell>
  );
}

export function LaptopChecklistTool() {
  const [useCase, setUseCase] = useState("jugar y editar vídeo ocasionalmente");
  const checklist = [
    "Definir presupuesto máximo y tiendas donde comprar con garantía en España.",
    "Comparar GPU por potencia real, no solo por nombre comercial.",
    "Revisar RAM mínima de 16 GB y posibilidad de ampliación.",
    "Confirmar pantalla: resolución, Hz, brillo y cobertura de color.",
    "Buscar reviews de temperatura y ruido antes de comprar.",
    `Validar que el equipo encaja con este uso: ${useCase}.`,
  ];

  return (
    <ToolShell
      toolId="laptop_checklist"
      eyebrow="Checklist"
      title="Checklist para comprar portátil"
      description="Una lista corta para no elegir solo por descuento o por el nombre de la GPU."
    >
      <input
        className="focus-ring w-full rounded-md border border-slate-300 bg-slate-50 p-3 outline-none"
        value={useCase}
        onChange={(event) => setUseCase(event.target.value)}
      />
      <ul className="mt-4 grid gap-2">
        {checklist.map((item) => (
          <li
            key={item}
            className="flex gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700 shadow-sm"
          >
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </ToolShell>
  );
}
