# Competitor Cadence And Source Playbook

Updated: 2026-05-02

## Spain Competitor Cadence

Window measured: 2026-04-26 to 2026-05-02.

Method:
- Webedia sites were checked through public archive pages and RSS/homepage validation.
- ADSLZone was checked through public sitemaps and feed snippets.
- Feed-only counts can undercount if the feed exposes only the latest items, so archive/sitemap counts are preferred when available.

| Site | Measured output in window | Average/day | Notes |
| --- | ---: | ---: | --- |
| Xataka | 248 posts | 35.43 | Large multi-vertical newsroom. Not a realistic direct target for a new domain. |
| Compradiccion | 70 posts | 10.00 | Closest benchmark for offers/chollos. Strong cadence around deals and buying guides. |
| Motorpasion | 79 posts | 11.29 | Closest benchmark for car/mobility content. Mixes news, curiosities, buying context and EV topics. |
| ADSLZone | 199 posts | 28.43 | Very broad network-style cadence across tech, operators, streaming, products and tutorials. |

Operational decision:

```text
chollostech: 5/day
ia-facil: 4/day
coche-electrico: 3/day
total: up to 12/day
```

Reason:
- It tracks the smaller relevant competitors without trying to copy Xataka/ADSLZone newsroom volume.
- It fits the current Vercel setup: 2 cron runs/day x 6 max articles/run.
- It keeps room for quarantine when the AI reviewer blocks weak articles.

## International Sources To Watch

| Source | Best blog | Useful angle |
| --- | --- | --- |
| The Verge | IA Facil | Windows, Microsoft, AI, consumer tech, platform changes. Turn into practical Spain-focused explainers. |
| Android Authority | IA Facil | Android apps, Google features, phones and user pain points. Turn into tutorials/checklists. |
| 9to5Google | IA Facil | Google, Android, apps, AI experiments and deals. Good early signal source. |
| Ars Technica | IA Facil | AI policy, Windows, cybersecurity, software and deeper tech. Use carefully, avoid YMYL/medical/legal. |
| TechRadar | ChollosTech | Deals, buying guides, phones, laptops, wearables. Adapt to Spanish stores and euros. |
| Tom's Hardware | ChollosTech | GPUs, SSDs, RAM, CPUs, gaming hardware. Good for technical buying guides. |
| Electrek | Coche Electrico | Tesla, BYD, charging, EV market, energy. Adapt to Spanish/EU availability. |
| InsideEVs | Coche Electrico | EV buying, battery health, range, charging and manufacturer moves. Good evergreen angles. |

## Article Prompt Rules

The writer prompt now forces:
- use source as signal, not as translated base;
- explain what changes for Spain;
- avoid exact prices/specs unless present in the signal;
- include criteria, risks, local availability, alternatives and FAQ;
- use sober editorial tone;
- mention when an international item may not apply directly in Spain.

## Source Links

- https://www.xataka.com/
- https://www.compradiccion.com/
- https://www.motorpasion.com/
- https://www.adslzone.net/
- https://www.theverge.com/
- https://www.techradar.com/
- https://www.tomshardware.com/
- https://www.androidauthority.com/
- https://9to5google.com/
- https://electrek.co/
- https://insideevs.com/
- https://arstechnica.com/
