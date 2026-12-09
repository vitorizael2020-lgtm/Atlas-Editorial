# Atlas Editorial ES

MVP de uma plataforma multi-blog para Espanha, preparada para operar 3 blogs iniciais e escalar para mais nichos depois de validar dados no Search Console.

## O que esta implementado

- Next.js App Router com TypeScript e Tailwind.
- 3 blogs iniciais: ChollosTech Espana, IA Facil Espana e Coche Electrico Barato.
- Artigos publicados com SEO metadata, schema JSON-LD, fontes, FAQ e blocos de afiliado.
- Painel editorial em `/admin` com fila, score de ideias e gerador de rascunho.
- Editor operacional em `/admin` que salva artigos em `data/articles.json`.
- API `/api/articles` para listar, criar e mudar status de artigos.
- Automacao editorial em `/api/automation/run` com writer IA/fallback, revisor IA/fallback, publicacao automatica e quarentena.
- Cron protegido em `/api/cron/editorial` usando `CRON_SECRET`.
- Logs em `data/automation-log.json`, cotas em `data/automation-state.json` e metricas em `data/metrics.json`.
- API de tendencias em `/api/trends` usando Google Trends Espanha RSS.
- API de rascunho em `/api/draft`, com fallback local e suporte opcional a OpenAI.
- AdSense global, `ads.txt`, blocos de anuncio e auditoria de monetizacao.
- Manutencao protegida de monetizacao e imagens geradas em `/api/maintenance/*`.
- RSS por blog em `/<blog>/rss.xml`.
- `sitemap.xml`, `robots.txt`, paginas legais e ferramentas uteis em `/herramientas`.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Variaveis opcionais

```bash
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-5.4-mini
CRON_SECRET=troque-este-segredo
DATABASE_URL=postgres://...
ADMIN_SECRET=troque-este-admin-secret
GOOGLE_ADSENSE_PUBLISHER_ID=pub-...
NEXT_PUBLIC_GOOGLE_ADSENSE_PUBLISHER_ID=pub-...
NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG=sua-tag
GENERATED_IMAGE_DB_MAX_MB=180
```

Sem `OPENAI_API_KEY`, a API `/api/draft` retorna um rascunho estruturado de fallback para revisao humana.
Sem `OPENAI_API_KEY`, a automacao tambem funciona com writer/revisor deterministico para validar o fluxo.
Sem `DATABASE_URL`, o projeto usa `data/*.json`. Com `DATABASE_URL`, cria automaticamente a tabela `app_store` e persiste artigos, logs, cotas e metricas em Postgres.
Sem `ADMIN_SECRET`, o admin fica aberto para desenvolvimento local. Com `ADMIN_SECRET`, `/admin` e APIs de mutacao exigem login ou header `x-admin-secret`.

## Operacao editorial local

1. Abra `/admin`.
2. Crie o artigo no editor operacional.
3. Use status `review` enquanto revisa fontes, texto, links e promessas do titulo.
4. Mude para `published` quando estiver pronto.
5. O arquivo `data/articles.json` sera criado automaticamente e passa a ser a fonte dos blogs.

## Automacao

No `/admin`, use "Executar automacao agora" para rodar:

```text
fontes/tendencias -> writer -> revisor IA -> published ou quarantine -> log
```

Regras principais:

- artigos aprovados publicam automaticamente;
- artigos reprovados ficam em `quarantine`;
- duplicados sao ignorados;
- limites diarios padrao em revisao AdSense: ChollosTech 2, IA Facil 1, Coche Electrico 1;
- `/api/cron/editorial` exige `Authorization: Bearer $CRON_SECRET`.

## Deploy

Para producao na Vercel:

1. Configure `NEXT_PUBLIC_SITE_URL`, `OPENAI_API_KEY`, `CRON_SECRET` e `DATABASE_URL`.
2. Configure tambem `ADMIN_SECRET` para proteger `/admin`.
3. Use Neon, Supabase ou outro Postgres serverless para `DATABASE_URL`.
4. O arquivo `vercel.json` agenda execucoes controladas durante o dia.
5. O cron da Vercel chama `/api/cron/editorial` via GET; o endpoint tambem aceita POST para testes.
6. Verifique `/admin` ou `/api/system/status` para confirmar prontidao.

## Proximas etapas recomendadas

1. Comprar/conectar dominio e definir `NEXT_PUBLIC_SITE_URL`.
2. Substituir textos legais por versoes finais.
3. Criar contas de afiliado e trocar URLs placeholder.
4. Conectar Google Search Console e escalar apenas os nichos com impressoes.
5. Revisar semanalmente `PROJECT_GROWTH_AUDIT.md` e priorizar receita por pagina, nao volume bruto.

Veja tambem `LAUNCH_CHECKLIST.md` para o passo a passo de publicacao.
