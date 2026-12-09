import Link from "next/link";
import type { Editor } from "@/lib/types";

export function EditorByline({ editor }: { editor: Editor }) {
  return (
    <Link
      href={`/autores/${editor.id}`}
      className="mt-6 flex max-w-xl items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-slate-400"
    >
      <div
        className="h-11 w-11 shrink-0 rounded-full bg-cover bg-center ring-1 ring-slate-200"
        style={{ backgroundImage: `url(${editor.avatar})` }}
      />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
          Por
        </p>
        <p className="text-sm font-semibold text-slate-950">{editor.name}</p>
        <p className="text-sm text-slate-600">{editor.role}</p>
      </div>
    </Link>
  );
}
