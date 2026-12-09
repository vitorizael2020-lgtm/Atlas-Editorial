export function withAmazonAssociateTag(url: string) {
  const tag = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG?.trim();
  if (!tag || !/amazon\./i.test(url)) return url;

  try {
    const parsed = new URL(url);
    parsed.searchParams.set("tag", tag);
    return parsed.toString();
  } catch {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}tag=${encodeURIComponent(tag)}`;
  }
}

export function amazonSearchUrl(query: string) {
  return withAmazonAssociateTag(`https://www.amazon.es/s?k=${encodeURIComponent(query)}`);
}

/**
 * Awin advertisers we are joined with. Add a new entry here only after the
 * partnership shows up as `Joined` in https://ui.awin.com/toolbox/link-builder
 * so we never wrap a URL with a merchant ID we cannot actually monetize.
 *
 * Keys are merchant host substrings (lowercase, without `www.`). The matcher
 * uses `includes`, so `mi.com` will match both `mi.com/es` and `www.mi.com`.
 */
export const AWIN_JOINED_ADVERTISERS: Record<string, { id: number; label: string }> = {
  "mi.com": { id: 23677, label: "Xiaomi ES" },
};

function getAwinPublisherId() {
  return process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID?.trim() || null;
}

function findAwinAdvertiser(url: string) {
  let host: string;
  try {
    host = new URL(url).host.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  for (const [key, advertiser] of Object.entries(AWIN_JOINED_ADVERTISERS)) {
    if (host.includes(key)) return advertiser;
  }
  return null;
}

/**
 * Wrap a destination URL in an Awin tracking link if we are joined with the
 * advertiser. Falls back to the raw URL when:
 *
 *   - `NEXT_PUBLIC_AWIN_PUBLISHER_ID` is missing.
 *   - The URL host does not match any joined advertiser.
 *   - The URL is already an awin1.com tracking link (avoid double-wrapping).
 *
 * `clickref` becomes the `clickref` querystring Awin reports back, which lets
 * us slice revenue per article in the dashboard.
 */
export function withAwinDeepLink(url: string, clickref?: string) {
  if (!url) return url;
  if (/awin1\.com\/cread\.php/i.test(url)) return url;

  const publisherId = getAwinPublisherId();
  if (!publisherId) return url;

  const advertiser = findAwinAdvertiser(url);
  if (!advertiser) return url;

  const params = new URLSearchParams({
    awinmid: String(advertiser.id),
    awinaffid: publisherId,
    ued: url,
  });
  const ref = clickref?.trim();
  if (ref) params.set("clickref", ref.slice(0, 80));

  return `https://www.awin1.com/cread.php?${params.toString()}`;
}

/**
 * Best-effort affiliate wrapper. Tries Awin first (joined-merchant deep
 * link), then Amazon associate tag. Anything else passes through unchanged.
 */
export function withAffiliateTracking(url: string, clickref?: string) {
  const awin = withAwinDeepLink(url, clickref);
  if (awin !== url) return awin;
  return withAmazonAssociateTag(url);
}

/**
 * Build an Awin tracking link straight from a merchant key + path, without
 * needing a full URL on hand. Useful when the article only knows the product
 * SKU or category slug.
 */
export function awinDeepLinkFor(
  merchantKey: keyof typeof AWIN_JOINED_ADVERTISERS,
  destinationUrl: string,
  clickref?: string,
) {
  const advertiser = AWIN_JOINED_ADVERTISERS[merchantKey];
  const publisherId = getAwinPublisherId();
  if (!advertiser || !publisherId) return destinationUrl;

  const params = new URLSearchParams({
    awinmid: String(advertiser.id),
    awinaffid: publisherId,
    ued: destinationUrl,
  });
  const ref = clickref?.trim();
  if (ref) params.set("clickref", ref.slice(0, 80));

  return `https://www.awin1.com/cread.php?${params.toString()}`;
}

export function xiaomiSearchUrl(query: string, clickref?: string) {
  const destination = `https://www.mi.com/es/search?keyword=${encodeURIComponent(query)}`;
  return awinDeepLinkFor("mi.com", destination, clickref);
}

/**
 * True when the destination URL can pay us a commission:
 *
 *   - Amazon (tagged via NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG)
 *   - awin1.com (an already-wrapped Awin tracking link)
 *   - The host of any merchant in AWIN_JOINED_ADVERTISERS
 *
 * Picks pointing at retailers we asked to join but were rejected by
 * (PcComponentes-ES, Samsung ES, etc. per the Awin Activity Stream) return
 * `false` so the renderer can drop them — there's no point taking screen
 * space for a link we don't earn from.
 *
 * Add a merchant to `AWIN_JOINED_ADVERTISERS` the moment the partnership
 * status flips to `Joined` and it becomes monetizable here automatically.
 */
export function isMonetizableUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  let host: string;
  try {
    host = new URL(url).host.toLowerCase().replace(/^www\./, "");
  } catch {
    return false;
  }

  if (/(^|\.)amazon\./.test(host)) return true;
  if (host === "awin1.com") return true;

  for (const key of Object.keys(AWIN_JOINED_ADVERTISERS)) {
    if (host.includes(key)) return true;
  }
  return false;
}
