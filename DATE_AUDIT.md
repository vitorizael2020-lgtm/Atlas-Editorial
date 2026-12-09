# Auditoria De Datas E Horarios

Data da auditoria: 2026-05-01  
Fuso operacional do site: `Europe/Madrid`  
Ambiente analisado: `http://127.0.0.1:3000`

## Resultado

Nenhum erro de data encontrado nos artigos.

- Artigos analisados: 76.
- Datas invalidas: 0.
- Datas futuras em relacao a 2026-05-01: 0.
- Artigos com `updatedAt` anterior a `publishedAt`: 0.
- Artigos com timestamp explicito UTC: 60.
- Artigos com data simples `YYYY-MM-DD`: 16.

## Correcoes Aplicadas

- Criado utilitario central em `src/lib/dates.ts`.
- Datas publicas agora aparecem em formato espanhol.
- Datas simples aparecem sem horario inventado.
- Timestamps reais aparecem convertidos para `Europe/Madrid`.
- Schema/OG/RSS/sitemap usam normalizacao consistente.
- Removido texto enganoso de afiliados que dizia "precos atualizados hoje" quando o link era apenas uma busca de loja.

## Cron

`vercel.json` usa horarios em UTC:

- `0 7 * * *`
- `0 15 * * *`

Em 2026-05-01, Espanha esta em horario de verao (`CEST`, UTC+2), entao esses horarios equivalem a:

- 09:00 em Espanha.
- 17:00 em Espanha.

Observacao: Vercel Cron usa UTC. No inverno espanhol, esses mesmos crons passam a equivaler a 08:00 e 16:00 em Espanha. Isso nao quebra o sistema, mas deve ser lembrado se o objetivo for publicar sempre exatamente no mesmo horario local durante todo o ano.

## Referencia Google

Google recomenda que datas visiveis e dados estruturados sejam consistentes, que nao usem datas futuras e que `datePublished`/`dateModified` representem publicacao ou atualizacao real da pagina.

Referencia: https://developers.google.com/search/docs/appearance/publication-dates
