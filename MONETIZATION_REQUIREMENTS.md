# Monetization Requirements - Spain Blogs

Updated: 2026-05-14

This checklist is based on official platform documentation reviewed on 2026-05-01. It is an operational checklist, not legal advice.

## Current Site Status

Ready or mostly ready:
- Public editorial pages exist: privacy, terms, contact, about, editorial policy.
- Articles have editor byline, publication/update dates, sources and affiliate disclosure.
- Published articles are blocked below 700 words.
- Repeated stock-like images were replaced by unique local SVG cover images.
- Affiliate links use `rel="nofollow sponsored noopener noreferrer"`.
- AdSense is approved for `pub-3454676244877679`.
- `/ads.txt` contains the approved AdSense seller line.

Still required before real monetization:
- Domain must be live and crawled from the root domain.
- Add the site to Google Search Console and submit `/sitemap.xml`.
- Configure a real contact email on the domain.
- Keep `GOOGLE_ADSENSE_PUBLISHER_ID=pub-3454676244877679` configured in production.
- Add a Google-certified CMP before serving personalized ads to users in the EEA, UK or Switzerland.
- Do not buy traffic, exchange traffic or click/test live ads or affiliate links in a way that creates invalid activity.

## Google AdSense

Official requirements and risk points:
- The site needs unique content, clear navigation and a good user experience.
- Google can review the whole site, not only the URL used in the application.
- Rejection causes include insufficient text, under-construction pages, low-value/originality issues, content policy problems, navigation problems, bad traffic sources and unsupported languages.
- Google ads must not appear on pages with no publisher content, low-value content, more ads/promotional material than content, malware, abusive experiences or unsupported language.
- Privacy policy must disclose Google-related data collection/sharing, including cookies, web beacons, IP addresses or identifiers.
- For EEA/UK/Switzerland ad delivery, Google requires a certified CMP compatible with IAB TCF.
- `ads.txt` must be reachable at the root domain and contain `google.com, pub-..., DIRECT, f08c47fec0942fa0` once the publisher ID exists.

Implementation notes:
- Current `/ads.txt` returns a pending comment until `GOOGLE_ADSENSE_PUBLISHER_ID` is configured.
- Do not apply with an empty template site. Apply after domain is live, Search Console is connected and at least the main blog has stable indexed articles.
- Recommended application threshold: 50-80 useful articles on the main blog, all legal pages visible, no broken navigation, no placeholder content.

Sources:
- https://support.google.com/adsense/answer/9724
- https://support.google.com/adsense/answer/7299563
- https://support.google.com/adsense/answer/81904
- https://support.google.com/adsense/answer/10502938
- https://support.google.com/adsense/answer/48182
- https://support.google.com/adsense/answer/12171612
- https://support.google.com/adsense/answer/7679060
- https://support.google.com/adsense/answer/7670013

## Amazon Afiliados Spain

Official requirements and risk points:
- After registration, Amazon reviews the application after at least 3 qualified sales in the first 180 days.
- Amazon says it reviews all provided sites and that they should have original content; as a rule, sites should have at least 10 posts, be public and include recent website content created within the last 60 days.
- The operating agreement requires the site to identify itself clearly as an Amazon Affiliate.
- Every affiliate link/review needs a clear, visible disclosure near the link.
- The required site-level wording in Spain is: "En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables".
- Do not imply Amazon sponsors, endorses or is partnered with the site beyond the affiliate relationship.
- Do not buy through your own affiliate links or for friends/family/customers.
- Do not advertise Amazon coupons unless Amazon explicitly permits it.
- Do not display Amazon prices/availability manually unless they are current and timestamped according to Amazon rules. Safer early approach: link to Amazon without showing exact Amazon price unless using approved official tools/API.
- Product Advertising API access/rate limits depend on qualifying Amazon revenue, so do not design the MVP around Amazon API data.
- Use only properly tagged Amazon special links after approval.

Implementation notes:
- The exact Amazon disclosure is now present in terms, editorial policy, article affiliate notice when Amazon links exist, and the affiliate box.
- Keep Amazon links manual at first. Do not automate price claims from scraped Amazon pages.
- Add `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG` after the Amazon account is approved.

Sources:
- https://afiliados.amazon.es/help/operating/agreement
- https://afiliados.amazon.es/help/node/topic/G8TW5AE9XL2VX9VM
- https://afiliados.amazon.es/help/node/topic/GHQNZAU6669EZS98
- https://afiliados.amazon.es/help/operating/policies
- https://afiliados.amazon.es/help/node/topic/GPSPSUGXUX7V87QZ
- https://afiliados.amazon.es/help/node/topic/GUPDNS3EVD952D97
- https://afiliados.amazon.es/help/node/topic/GLL6HEVVWUKMQDDQ

## PcComponentes / Awin

Official requirements and risk points:
- PcComponentes uses Awin for the affiliate program.
- The main payment model is CPA, commission per valid sale.
- Acceptance requires quality content related directly or complementarily to PcComponentes' business.
- PcComponentes reviews applications, terms and allowed publisher verticals.
- Reported commission can be up to 7%, varying by product category.
- Sales can stay pending until delivery/return windows are handled.

Implementation notes:
- ChollosTech is the strongest fit for PcComponentes because it has tech buying guides and deal/comparison pages.
- Apply only after the domain is live and ChollosTech has enough visible, useful Spanish content.
- Add `PCCOMPONENTES_AWIN_ID` after approval.

Sources:
- https://www.pccomponentes.com/afiliados
- https://help.pccomponentes.com/hc/es-es/articles/21057190055197-FAQ-Afiliados

## AliExpress Portals

Official requirements and risk points:
- Enrollment is through `https://portals.aliexpress.com`.
- AliExpress can reject unsuitable applications at its discretion.
- Participants must provide accurate required information, including site/media and contact details.
- The participant is responsible for site/media security, lawful content, privacy compliance and avoiding fraudulent activity.
- Fraud includes attempts to create sales, leads or clicks with robots, frames, iframes, scripts or manual refreshing.
- AliExpress can charge back fraudulent or invalid qualifying actions and suspend account functions when required information is missing or inaccurate.

Implementation notes:
- Use AliExpress only for products where it genuinely adds value for Spain readers, such as budget accessories, cables, storage, gadgets and Xiaomi ecosystem items.
- Avoid "coupon-only" thin pages and avoid claims that resemble official seller guarantees unless sourced.
- Add `ALIEXPRESS_AFFILIATE_ID` after approval.

Sources:
- https://terms.alicdn.com/legal-agreement/terms/suit_bu1_aliexpress/suit_bu1_aliexpress202003132026_84536.html
- https://portals.aliexpress.com

## SaaS / AI Affiliate Programs

General requirements to expect:
- Public site with clear topic fit and original content.
- Visible affiliate disclosure and privacy policy.
- No brand-bidding ads unless explicitly allowed.
- No misleading performance claims about AI tools.
- No spam, cookie stuffing, fake traffic or forced clicks.

Implementation notes:
- Apply later for `IA Facil`, after it has tool reviews, tutorials and comparison pages.
- Start with programs that fit user intent: AI writing, transcription, automation, productivity, design and education tools.
- Create review pages that compare real use cases, limitations, prices and alternatives instead of generic "best tools" lists.

## Application Order

1. Finish domain activation and DNS.
2. Confirm `https://lamejoreleccion.es`, `/robots.txt`, `/sitemap.xml`, `/rss.xml` routes and `/ads.txt` are accessible.
3. Add Search Console and submit sitemap.
4. Apply to Amazon Afiliados and PcComponentes/Awin first for ChollosTech.
5. Apply to AliExpress after product/deal pages are stable.
6. Apply to AdSense after the site has stable indexed content and a CMP plan.
7. Apply to SaaS/AI programs after `IA Facil` has real review/comparison pages.
