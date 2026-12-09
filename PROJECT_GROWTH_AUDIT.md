# Project growth audit - La Mejor Eleccion

Data: 2026-05-14  
Papel: gestao de produto, SEO, monetizacao e operacao editorial

## Estado atual

- Site publicado em producao: https://www.lamejoreleccion.es
- AdSense: propriedade verificada e revisao solicitada.
- Codigo AdSense global: instalado.
- `ads.txt`: publicado e correto.
- Storage: Postgres/Supabase em producao.
- Conteudo no banco de producao: 241 artigos.
- Monetizacao explicita:
  - 135 artigos com `productPicks`.
  - 102 artigos com intencao de compra ainda pendentes.
  - `chollostech`: 10 pendentes depois do primeiro backfill/limpeza.
- Supabase:
  - Banco apos manutencao: cerca de 140 MB.
  - Tabela de imagens geradas: 60 imagens, 126,6 MB, abaixo do limite operacional de 180 MB.
- Lighthouse home:
  - Desktop: Performance 98, SEO 100, LCP 1,0 s, CLS 0.
  - Mobile: Performance 86, SEO 100, LCP 2,4 s, CLS 0.
  - Ajuste feito: Ad Block Recovery desativado por padrao; AdSense e metatag mantidos.

## Acoes executadas em 2026-05-14

- Deploy publicado em producao na Vercel.
- Verificado dominio `lamejoreleccion.es` com DNS da Vercel correto.
- Confirmadas variaveis principais de producao na Vercel: AdSense, Amazon tag, OpenAI, banco, admin e cron.
- Reduzido risco do Supabase:
  - Removidas 49 imagens geradas antigas.
  - Recuperados 90,5 MB logicos.
  - Executado `VACUUM FULL`, reduzindo o banco de 234 MB para 140 MB.
  - Criado endpoint protegido `/api/maintenance/generated-images` para compactacao futura.
  - Criado fallback SVG para `/api/generated-images/...`, evitando imagem quebrada quando a imagem pesada for removida.
- Melhorada performance mobile:
  - Google Analytics passou para `lazyOnload`.
  - Ad Block Recovery ficou opt-in.
- Monetizacao:
  - Preparados blocos de compra em ChollosTech.
  - Removidos product picks fracos de noticias sem intencao real de compra.
  - Classificador ajustado para nao monetizar artigos de data center, AWS, infraestrutura ou noticia corporativa como se fossem guia de compra.

## Benchmark de concorrentes

Fontes verificadas em 2026-05-14:

- Xataka Seleccion: https://www.xataka.com/categoria/seleccion
- Xataka guias/ofertas por categoria: https://www.xataka.com/mejores-ofertas/moviles-accesorios
- Hibridos y Electricos: https://www.hibridosyelectricos.com/coches/tiene-432-km-autonomia-es-volkswagen-electrico-mas-barato-con-plan-auto-puedes-comprarlo-en-espana-30300_85010_102.html
- Genbeta IA: https://www.genbeta.com/categoria/inteligencia-artificial
- ADSLZone IA: https://www.adslzone.net/noticias/ia/
- Idealo moviles: https://www.idealo.es/cat/19116/moviles.html
- CholloCheck: https://chollocheck.com/
- Nolodejesescapar: https://nolodejesescapar.com/

### Xataka Seleccion

Fonte: https://www.xataka.com/categoria/seleccion

O que fazem bem:

- Publicam muitas pecas por dia, com data, autor e temas em alta.
- Misturam noticias de oferta com guias evergreen.
- Usam canais de retencao: newsletter, Telegram, redes e RSS.
- Titulos tem preco, loja, produto e tensao editorial.

Como competir:

- Nao tentar ganhar por volume puro.
- Ganhar em utilidade: "quando compensa", "para quem serve", "o que revisar antes".
- Criar paginas vivas por tema: Xiaomi barato, Fire TV, Android Auto, coche electrico barato.
- Reforcar autor, criterio editorial e bloco de decision. Eles ganham por autoridade; nos precisamos ganhar por clareza de compra.

### Idealo / comparadores de preco

O que fazem bem:

- Cobertura massiva de lojas e ofertas.
- Comparacao de preco, fichas tecnicas e historico.
- Capturam usuario ja no fim do funil de compra.

Como competir:

- Nao tentar virar comparador puro sem feed de precos.
- Usar nossa vantagem editorial: explicar o que revisar antes de clicar.
- Encaminhar para busca/oferta com transparencia quando nao houver preco fechado.

### Chollometro, CholloCheck e sites de chollos

O que fazem bem:

- Forte frescor e sensacao de oportunidade.
- Linguagem direta, preco no primeiro bloco e comunidade/validacao social.
- Alto potencial de clique afiliado.

Como competir:

- Evitar "chollo pelo chollo".
- Usar contexto: para quem serve, risco da oferta, compatibilidade e alternativa.
- Criar paginas recorrentes com atualizacao: "ofertas tech de hoy", "apps rebajadas", "smart TV para futbol".

### Compradiccion

Fonte: https://www.compradiccion.com/electrodomesticos-y-hogar/mejores-chollos-dispositivos-amazon-echo-ring-fire-tv-stick

O que fazem bem:

- Avisam quando uma oferta pode estar desatualizada.
- Mostram comparacao de lojas e preco variavel.
- Incluem aviso de afiliados perto dos blocos de compra.
- Chamam o usuario para Telegram/Twitter/Facebook.

Como competir:

- Manter aviso de preco variavel em todos os blocos de compra.
- Criar CTA de newsletter/Telegram quando a base editorial estiver mais forte.
- Priorizar artigos com intencao de compra.

### Andro4all / La Razon tecnologia-consumo

Fonte: https://www.larazon.es/tecnologia-consumo/android/

O que fazem bem:

- Cobrem Android, apps, Google, IA e novidades com frequencia.
- Transformam noticia em consumo rapido.
- Usam autores, categorias e links internos.

Como competir:

- IA Facil deve deixar de ser apenas noticia e virar tutorial pratico.
- Cada artigo de IA precisa responder: "o que eu faco agora no meu Android/PC?".
- Melhor oportunidade: ChatGPT, Gemini, Android Auto, apps gratis/rebajadas e privacidade.

### Genbeta / ADSLZone IA

O que fazem bem:

- Frequencia alta em IA, apps, navegadores, ChatGPT, Gemini e software.
- Cobrem noticia rapidamente.
- Bons titulos para Discover.

Como competir:

- IA Facil nao deve ser so noticia.
- Prioridade: tutorial pratico, checklist, prompts, comparativas de uso e templates.
- Produto proprio natural: pack de prompts em espanhol e mini-ferramentas gratuitas.

### Motorpasion

Fonte: https://www.motorpasion.com/observatorio-motorpasion/ayudas-coche-electrico

O que fazem bem:

- Explicam incentivos, limites, prazos e regras.
- Usam contexto fiscal, regional e perguntas praticas.
- Criam artigos que continuam uteis por meses.

Como competir:

- Coche Electrico Barato deve virar uma ferramenta de decisao, nao so noticias.
- Criar calculadoras: custo por km, carga em casa, comparador gasolina vs eletrico.
- Atualizar periodicamente artigos sobre ayudas, autonomia real e ZBE.

### Hibridos y Electricos

O que fazem bem:

- Conteudo de compra com preco, autonomia, ayudas e contexto espanhol.
- Autoridade forte no nicho de mobilidade eletrica.
- Artigos continuam relevantes por meses.

Como competir:

- Coche Electrico Barato precisa focar em decisao economica: preco final, carga em casa, custo por km, autonomia real e ayudas.
- Monetizacao de `coche-electrico` nao deve depender de Amazon; deve caminhar para leads, comparadores, seguros, wallbox e calculadoras.

## Diagnostico do nosso site

### Pontos fortes

- Base tecnica esta correta para AdSense: script, metatag e ads.txt.
- SEO tecnico esta bom no Lighthouse.
- Conteudo ja tem escala inicial: 129 artigos.
- Artigos tem FAQ, fontes e estrutura de leitura.
- Blocos de compra e disclosure de afiliados ja existem.
- Sitemap e RSS existem.
- Automacao editorial ja possui limites diarios, deduplicacao, sinais e revisao.

### Problemas

- Monetizacao afiliada ainda esta fraca:
  - Apenas 1 artigo tem `productPicks` explicitos.
  - Muitos artigos com intencao de compra dependem de busca generica.
  - `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG` precisa estar configurado para comissao real.
- Performance mobile precisa melhorar:
  - Mobile ja subiu para 86, mas ainda perde pontos por scripts de terceiros.
  - Proximo ganho: carregar menos artigos/imagens nas listagens de editoria.
- Layout parece correto, mas ainda pouco memoravel:
  - Visual limpo, mas sem marca forte.
  - Cards sao bons, porem a portada ainda parece um template editorial generico.
- Confianca editorial precisa ser reforcada:
  - Evitar botoes que parecem interativos sem funcao real.
  - Adicionar mais sinais de revisao humana e criterios de compra.
- Automacao nao deve publicar em massa durante revisao do AdSense.

## Decisoes de produto

### Vamos alterar o layout?

Sim, mas em duas fases.

Fase 1, agora:

- Sem redesign radical durante a revisao do AdSense.
- Ajustes seguros: canonical, badges reais, CTAs claros, blocos de compra melhores, paginas de pilar.

Fase 2, depois da aprovacao final:

- Nova home mais editorial e mais densa.
- Melhor hierarquia por nicho: Compras, IA pratica, Coche electrico.
- Sidebar menos "card empilhado" e mais util: top comparativas, ferramentas, ofertas recentes.

### Vamos mudar as cores?

Nao agora de forma radical.

Recomendacao:

- Manter base clara e confiavel.
- Reduzir dependencia de azul/roxo como tema dominante.
- Usar paleta por editoria:
  - Compras tech: verde/teal com preto.
  - IA Facil: violeta apenas como acento, nao como tema principal.
  - Coche electrico: amarelo/verde com fundo neutro.
- Criar uma identidade visual propria depois da aprovacao AdSense.

### Como vamos ganhar dinheiro?

Ordem de prioridade:

1. AdSense automatico.
   - Ativar anuncios automaticos por site.
   - In-page e ancora ligados.
   - Evitar formatos agressivos ate medir RPM e rejeicao.
2. Amazon Afiliados.
   - Configurar tag.
   - Priorizar artigos de intencao de compra.
   - Inserir `productPicks` reais em paginas com trafego.
3. Afiliados complementares.
   - PcComponentes, MediaMarkt, AliExpress, Decathlon, ferramentas SaaS de IA.
4. Produto proprio.
   - Pack de prompts em espanhol.
   - Checklist de compra tech.
   - Planilha/calculadora de coche electrico.
5. Newsletter/Telegram.
   - Capturar usuarios que querem ofertas e guias.

## Politica de automacao

Durante revisao AdSense:

- Rodar automacao apenas em modo controlado.
- Cron reduzido para 3 execucoes por dia.
- Limites diarios padrao:
  - `chollostech`: 2 artigos/dia.
  - `ia-facil`: 1 artigo/dia.
  - `coche-electrico`: 1 artigo/dia.
- Nao publicar conteudo sensivel, politico, saude, financeiro ou juridico.
- Nao publicar ofertas sem aviso de preco variavel.
- Toda automacao precisa manter fontes, contexto local da Espanha e baixa promessa.

Depois da aprovacao:

- `chollostech`: 3 a 5 pecas/dia, mas 70% devem ter intencao de compra.
- `ia-facil`: 2 a 4 pecas/dia, foco em tutorial e Android/ChatGPT/Gemini.
- `coche-electrico`: 1 a 2 pecas/dia, foco em evergreen e calculadoras.

## Backlog prioritario

### Hoje

- Ativar anuncios automaticos no AdSense.
- Confirmar `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG`.
- Corrigir canonical da home.
- Remover UI falsa de acoes em artigo.
- Evitar redesign radical enquanto a revisao esta pendente.

### Proximas 48 horas

- Criar 10 paginas pilar:
  - Mejores moviles Xiaomi calidad-precio.
  - Fire TV Stick: cual comprar.
  - Apps Android rebajadas: como revisar.
  - ChatGPT gratis vs pago.
  - Gemini en Android.
  - Android Auto con Gemini.
  - Portatil gaming barato.
  - SSD externo para portatil.
  - Coche electrico barato Espana.
  - Cuanto cuesta cargar un coche electrico.
- Adicionar product picks aos 20 artigos com maior intencao de compra.
- Criar blocos de link interno entre paginas pilar e noticias recentes.

### Proxima semana

- Criar newsletter/Telegram de ofertas.
- Melhorar home para parecer mais marca editorial.
- Criar dashboard simples de receita:
  - pageviews.
  - cliques afiliados.
  - CTR de blocos de compra.
  - RPM AdSense.
  - top paginas.
- Revisar performance LCP:
  - reduzir peso de imagens hero.
  - revisar scripts de terceiros.
  - melhorar prioridade de imagem principal.

## Regra de gestao

Nao vamos perseguir apenas trafego. O objetivo e receita por pagina.

Cada novo artigo deve responder pelo menos uma destas perguntas:

- Pode gerar clique afiliado?
- Pode gerar RPM bom em AdSense?
- Pode virar pagina pilar evergreen?
- Pode atrair Discover sem parecer clickbait?
- Pode fortalecer autoridade do site?

Se a resposta for "nao" para todas, nao publica.
