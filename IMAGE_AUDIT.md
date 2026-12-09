# Auditoria De Imagens

Data da auditoria: 2026-05-01  
Ambiente analisado: `http://127.0.0.1:3000`

## Resultado Antes

O site tinha repeticao visual alta:

- Artigos totais: 76.
- Imagens unicas: 18.
- Grupos de imagens repetidas: 16.
- `coche-electrico`: 25 artigos usando apenas 4 imagens.
- `ia-facil`: 25 artigos usando apenas 6 imagens.
- `chollostech`: 26 artigos usando apenas 8 imagens.

Isso deixava o site com aparencia de template/automacao e reduzia a percepcao de qualidade editorial.

## Correcao Aplicada

Foi criada uma camada de capas editoriais SVG geradas localmente:

- Rota: `/api/covers/[blog]/[slug]`.
- Arquivo principal: `src/lib/covers.ts`.
- Cada artigo agora aponta para uma capa unica baseada em blog, slug, categoria, titulo e tags.
- Sem custo de API.
- Sem risco de licenca de banco de imagem.
- Sem depender de hotlink externo.
- Fallback JSON e Postgres foram sincronizados.

## Resultado Depois

- Artigos totais: 76.
- Imagens/capas unicas: 76.
- Grupos repetidos: 0.
- Paths invalidos: 0.
- `npm run check`: aprovado.

## Decisao Sobre GPT Image

Nao vale gerar 76 imagens pagas agora, antes do dominio estar publico e antes de saber quais artigos vao receber impressoes no Search Console.

O melhor fluxo e:

1. Usar capas SVG unicas agora.
2. Publicar o dominio.
3. Medir Search Console.
4. Gerar imagens com GPT Image apenas para artigos com impressao/clique ou guias evergreen importantes.

## Custos OpenAI Verificados

Fontes oficiais:

- OpenAI API Pricing: https://openai.com/api/pricing/
- OpenAI Image generation guide: https://developers.openai.com/api/docs/guides/image-generation
- OpenAI detailed pricing: https://developers.openai.com/api/docs/pricing

Precos relevantes em 2026-05-01:

- `gpt-image-2`: imagem input $8 / 1M tokens, output $30 / 1M tokens, texto input $5 / 1M tokens.
- Estimativa por imagem `1536x1024`:
  - Low: ~$0.005.
  - Medium: ~$0.041.
  - High: ~$0.165.
- Para 61 artigos publicados:
  - Low: ~$0.31.
  - Medium: ~$2.50.
  - High: ~$10.07.
- Para 76 artigos totais:
  - Low: ~$0.38.
  - Medium: ~$3.12.
  - High: ~$12.54.

Observacao: o custo final tambem inclui tokens de texto do prompt e, se houver edicao com imagem de referencia, tokens de imagem de entrada. Para prompts simples, o custo adicional de texto costuma ser pequeno, mas nao e zero.

## Recomendacao

Usar GPT Image em lote pequeno, nao no site inteiro:

- 10 artigos evergreen principais em `medium`: cerca de $0.41 + prompts.
- 20 artigos com melhor tracao em `medium`: cerca de $0.82 + prompts.
- Evitar `high` no inicio; a diferenca visual pode nao justificar antes de haver trafego.

Prioridades para imagens geradas:

1. Guias de compra com afiliados.
2. Artigos que comecarem a receber impressoes no Search Console.
3. Paginas evergreen que queremos ranquear por meses.
4. Artigos de Discover com potencial visual forte.

## Proximo Passo Tecnico Opcional

Criar um gerador de imagens em lote com:

- `IMAGE_GENERATION_ENABLED=false` por padrao.
- Limite de custo por execucao.
- Geracao apenas para artigos marcados como `imagePriority`.
- Salvamento em `public/generated-images`.
- Campo `heroImageGeneratedAt`.
- Log de custo estimado por imagem.
