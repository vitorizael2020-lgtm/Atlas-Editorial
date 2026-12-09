# Launch Checklist

## Dominio

Dominio comprado: `lamejoreleccion.es`.

Status em 2026-05-02:

- DonDominio mostra o dominio como ativo.
- DNS publico ainda nao resolve para `lamejoreleccion.es` nem `www.lamejoreleccion.es`.
- Projeto local esta ligado a Vercel: `atlas-editorial`.

### Vercel

No projeto `atlas-editorial`, adicionar:

- `lamejoreleccion.es` como dominio principal de producao.
- `www.lamejoreleccion.es` redirecionando para `https://lamejoreleccion.es`.

Se a Vercel pedir verificacao por TXT, criar exatamente o registro TXT indicado no painel.

### DonDominio DNS

Na zona DNS do dominio, configurar:

```text
Tipo: A
Host/Nome: @
Valor: 76.76.21.21
TTL: automatico ou 3600
```

```text
Tipo: CNAME
Host/Nome: www
Valor: usar o valor indicado pela Vercel para o projeto
TTL: automatico ou 3600
```

Observacao: a Vercel normalmente aponta o apex para `76.76.21.21`, mas o CNAME do `www` deve seguir o valor exibido no painel da Vercel, porque pode variar. Remover registros A, AAAA ou CNAME antigos que conflitem com `@` ou `www`.

### Verificacao

Depois de salvar DNS, aguardar propagacao e testar:

```powershell
Resolve-DnsName lamejoreleccion.es
Resolve-DnsName www.lamejoreleccion.es
Invoke-WebRequest https://lamejoreleccion.es -UseBasicParsing
Invoke-WebRequest https://lamejoreleccion.es/sitemap.xml -UseBasicParsing
Invoke-WebRequest https://lamejoreleccion.es/robots.txt -UseBasicParsing
Invoke-WebRequest https://lamejoreleccion.es/ads.txt -UseBasicParsing
```

O site so deve ir para Search Console/AdSense quando `https://lamejoreleccion.es` abrir com SSL valido.

## Local

- `npm install`
- `npm run check`
- abrir `http://127.0.0.1:3000`
- abrir `/admin`
- clicar em `Auditar conteudo existente`
- clicar em `Executar automacao agora`
- conferir `/api/system/status`

## Variaveis De Producao

Obrigatorias antes de indexar:

- `NEXT_PUBLIC_SITE_URL=https://lamejoreleccion.es`
- `OPENAI_API_KEY`
- `CRON_SECRET`
- `ADMIN_SECRET`
- `DATABASE_URL`

Opcionais:

- `OPENAI_MODEL`, default `gpt-5.4-mini`
- `NEXT_PUBLIC_CONTACT_EMAIL=contacto@lamejoreleccion.es`
- `GOOGLE_ADSENSE_PUBLISHER_ID=pub-3454676244877679`
- `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG`, so depois da conta Amazon Afiliados

## Banco

Use Postgres serverless, por exemplo Neon ou Supabase.

O app cria automaticamente a tabela:

```sql
create table if not exists app_store (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
```

## Cron

`vercel.json` agenda execucoes a cada duas horas entre 04:00 e 22:00 UTC:

```text
0 4,6,8,10,12,14,16,18,20,22 * * *
```

Endpoint:

- `/api/cron/editorial`

Precisa receber:

```text
Authorization: Bearer $CRON_SECRET
```

## Automacao Editorial

Status verificado em 2026-05-02:

- O endpoint de cron existe em `/api/cron/editorial`.
- O cron esta declarado em `vercel.json` a cada duas horas durante o dia.
- Cada execucao chama `runEditorialAutomation` com `maxPerRun: 1`.
- Fontes monitoradas para oportunidades: Google Trends ES, Xataka Seleccion, Compradiccion, Chollometro, ADSLZone, Motorpasion, The Verge, Android Authority, 9to5Google, Ars Technica, TechRadar, Tom's Hardware, Electrek e InsideEVs.
- Os limites diarios por blog estao no codigo:

```text
chollostech: 5 artigos/dia
ia-facil: 4 artigos/dia
coche-electrico: 3 artigos/dia
```

Como o estado diario e salvo, cada execucao so publica se o blog ainda nao tiver preenchido as cotas. Com dez crons por dia e `maxPerRun: 1`, o teto pratico e 10 artigos/dia.

Requisitos para funcionar em producao:

- deploy de producao feito na Vercel;
- `CRON_SECRET` configurado na Vercel;
- `OPENAI_API_KEY` configurado na Vercel para gerar/revisar com IA real;
- `DATABASE_URL` configurado na Vercel para persistir artigos;
- Cron Jobs ativos no deploy de producao.

Estado do banco em 2026-05-02:

```text
76 artigos totais no Postgres
61 publicados
15 em quarentena
chollostech: 21 publicados
ia-facil: 20 publicados
coche-electrico: 20 publicados
```

Observacao: o arquivo local `data/articles.json` pode ter mais artigos que o banco. Em producao, quando `DATABASE_URL` existe, o app usa o Postgres como fonte principal.

## Depois Do Deploy

- confirmar que `NEXT_PUBLIC_SITE_URL` em producao e `https://lamejoreleccion.es`
- acessar `/login`
- entrar com `ADMIN_SECRET`
- abrir `/admin`
- confirmar `Pronto para producao`
- rodar uma automacao manual
- verificar artigos publicados/quarentena
- cadastrar dominio no Google Search Console
- enviar `/sitemap.xml`
- solicitar Amazon Afiliados/PcComponentes primeiro para monetizacao inicial
- so solicitar AdSense depois de conteudo suficiente, paginas indexadas e trafego inicial
