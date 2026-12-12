"use client";

import { useEffect } from "react";

/**
 * Awin Publisher MasterTag, consent-gated.
 *
 * The tag powers the Awin plugins activated in the publisher dashboard
 * (adMission disclosure, Convert-a-Link, Bounceless Tracking, wecantrack).
 * Affiliate attribution itself happens on the awin1.com click redirect, so
 * holding this script back until consent costs no commissions.
 *
 * Like the CMP banners on comparable Spanish affiliate sites, tracking
 * stays off until the visitor consents: the script is only injected once
 * the Funding Choices CMP reports consent for purpose 1 (store and/or
 * access information on a device), or that the GDPR does not apply.
 * If the CMP never appears, the tag never loads.
 */

type TcData = {
  gdprApplies?: boolean;
  purpose?: { consents?: Record<number, boolean> };
};

type TcfApi = (
  command: string,
  version: number,
  callback: (tcData: TcData, success: boolean) => void,
) => void;

declare global {
  interface Window {
    __tcfapi?: TcfApi;
  }
}

export function AwinMasterTag({ publisherId }: { publisherId: string | null }) {
  useEffect(() => {
    if (!publisherId || !/^\d+$/.test(publisherId)) return;

    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      const script = document.createElement("script");
      script.id = "awin-mastertag";
      script.src = `https://www.dwin2.com/pub.${publisherId}.min.js`;
      script.async = true;
      document.head.appendChild(script);
    };

    let tries = 0;
    const timer = window.setInterval(() => {
      const tcf = window.__tcfapi;
      if (typeof tcf === "function") {
        window.clearInterval(timer);
        tcf("addEventListener", 2, (tcData, success) => {
          if (!success || !tcData) return;
          if (tcData.gdprApplies === false) {
            load();
            return;
          }
          if (tcData.purpose?.consents?.[1]) load();
        });
      } else if (++tries > 40) {
        // CMP never appeared (e.g. consent message not live yet):
        // stay off rather than track without consent.
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [publisherId]);

  return null;
}
