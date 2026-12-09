const approvedPublisherId = "pub-3454676244877679";

export type AdSensePlacement = "sidebar" | "inArticle" | "feed" | "display" | "multiplex";

export function normalizeAdSensePublisherId(raw?: string | null) {
  const value = raw?.trim();
  if (!value) return null;
  if (value.startsWith("ca-pub-")) return value.replace(/^ca-/, "");
  if (value.startsWith("pub-")) return value;
  if (/^\d+$/.test(value)) return `pub-${value}`;
  return null;
}

export function getAdSensePublisherId() {
  return (
    normalizeAdSensePublisherId(process.env.GOOGLE_ADSENSE_PUBLISHER_ID) ??
    normalizeAdSensePublisherId(process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_PUBLISHER_ID) ??
    approvedPublisherId
  );
}

export function getAdSenseClientId() {
  const publisherId = getAdSensePublisherId();
  return publisherId ? `ca-${publisherId}` : null;
}

export function getAdSenseSlot(placement?: AdSensePlacement) {
  if (!placement) return null;

  const slots: Record<AdSensePlacement, string | undefined> = {
    sidebar: process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT,
    inArticle: process.env.NEXT_PUBLIC_ADSENSE_IN_ARTICLE_SLOT,
    feed: process.env.NEXT_PUBLIC_ADSENSE_FEED_SLOT,
    display: process.env.NEXT_PUBLIC_ADSENSE_DISPLAY_SLOT,
    multiplex: process.env.NEXT_PUBLIC_ADSENSE_MULTIPLEX_SLOT,
  };

  const slot = slots[placement]?.trim();
  return slot && /^\d+$/.test(slot) ? slot : null;
}
