"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSenseUnit({
  clientId,
  slot,
  label,
  format = "auto",
  responsive = true,
  className = "",
}: {
  clientId: string;
  slot: string;
  label: string;
  format?: "auto" | "fluid";
  responsive?: boolean;
  className?: string;
}) {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle ?? [];
      window.adsbygoogle.push({});
      initialized.current = true;
    } catch {
      // AdSense can throw while the script is blocked or still loading.
    }
  }, [clientId, slot]);

  return (
    <aside
      aria-label={label}
      className={`my-6 min-h-28 overflow-hidden rounded-lg border border-slate-200 bg-white ${className}`}
    >
      <p className="sr-only">{label}</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </aside>
  );
}
