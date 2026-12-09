import Script from "next/script";

/**
 * Awin Publisher MasterTag.
 *
 * Single script that powers every Awin plugin the publisher has activated in
 * their dashboard (https://ui.awin.com/toolbox/publisher-master-tag):
 *
 *   - adMission — automatic affiliate-link disclosure
 *   - Awin Convert-a-Link — converts plain merchant URLs into tracked links
 *   - Bounceless Tracking — first-party tracking accuracy
 *   - wecantrack — affiliate data aggregation
 *   - TRENDii — contextual shopping ads
 *
 * Plugins are toggled in the Awin panel, not here. The site only needs to
 * load this one script for every active plugin to run.
 *
 * `lazyOnload` keeps it out of the LCP path. Awin's script is non-critical
 * for the initial render — it processes outbound links and inserts overlays
 * after hydration.
 */
export function AwinMasterTag({ publisherId }: { publisherId: string | null }) {
  if (!publisherId) return null;

  // The publisher ID is purely numeric. Reject anything that isn't to avoid
  // a malformed `<script src>` pointing at an arbitrary host.
  if (!/^\d+$/.test(publisherId)) return null;

  return (
    <Script
      id="awin-mastertag"
      strategy="lazyOnload"
      src={`https://www.dwin2.com/pub.${publisherId}.min.js`}
    />
  );
}
