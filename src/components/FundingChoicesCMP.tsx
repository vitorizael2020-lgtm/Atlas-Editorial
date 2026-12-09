import Script from "next/script";

/**
 * Funding Choices CMP loader.
 *
 * Loads the Google-certified consent message script (`fundingchoicesmessages.google.com`)
 * required to serve personalized ads to users in the EEA, UK and Switzerland.
 *
 * This is the lightweight base script (~1.5kb gzipped). It also enables consent banners
 * configured in AdSense > Privacy & messaging.
 *
 * Loaded with `lazyOnload` so it never blocks LCP. The script handles its own
 * timing relative to `adsbygoogle.js`.
 *
 * Ad-block recovery extras (signalGooglefcPresent iframe + error-protection script)
 * are kept in `AdBlockRecovery` and remain opt-in via NEXT_PUBLIC_ENABLE_AD_BLOCK_RECOVERY.
 */
export function FundingChoicesCMP({ clientId }: { clientId: string | null }) {
  if (!clientId) return null;

  // Funding Choices expects the publisher ID without the "ca-" prefix.
  const pubId = clientId.startsWith("ca-") ? clientId.slice(3) : clientId;

  return (
    <Script
      id="fundingchoices-cmp"
      strategy="lazyOnload"
      src={`https://fundingchoicesmessages.google.com/i/${pubId}?ers=1`}
      crossOrigin="anonymous"
    />
  );
}
