# Plano Operacional AdSense

Atualizado: 2026-05-14  
Conta AdSense: `pub-3454676244877679`  
Dominio: `lamejoreleccion.es`

## P0 - Ativar Receita

- Completar o perfil de pagamentos no AdSense.
- Confirmar o site como vinculado em AdSense > Sites.
- Em AdSense > Sites > `lamejoreleccion.es`, usar "Check for updates" depois do deploy com `ads.txt` estatico.
- Manter `https://www.lamejoreleccion.es/ads.txt` respondendo exatamente:

```text
google.com, pub-3454676244877679, DIRECT, f08c47fec0942fa0
```

- Nao clicar em anuncios proprios, nao pedir cliques e nao comprar trafego barato.
- Configurar mensagem de consentimento no AdSense/Funding Choices para EEA, Reino Unido e Suica.
- Manter Ad Block Recovery desativado durante a revisao; ele e pesado no mobile e nao e requisito para aprovacao.

## P1 - Configuracao De Anuncios

- Deixar Auto Ads ativo no inicio para Google aprender os melhores posicionamentos.
- Criar estes blocos manuais quando houver dados iniciais:
  - Display responsivo para sidebar.
  - In-article para meio de artigo.
  - In-feed para listas de artigos.
  - Multiplex apenas em paginas de artigo com conteudo relacionado suficiente.
- Preencher no Vercel as variaveis:

```text
NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT=
NEXT_PUBLIC_ADSENSE_IN_ARTICLE_SLOT=
NEXT_PUBLIC_ADSENSE_FEED_SLOT=
NEXT_PUBLIC_ADSENSE_DISPLAY_SLOT=
NEXT_PUBLIC_ADSENSE_MULTIPLEX_SLOT=
```

Sem esses slots, o site usa apenas Auto Ads.

## P2 - Operacao Semanal

- Segunda: revisar relatorio AdSense por pagina e anotar top 10 URLs por Page RPM.
- Terca: melhorar os 5 artigos com mais impressoes e RPM baixo.
- Quarta: publicar ou atualizar comparativas com intencao de compra em `chollostech`.
- Quinta: revisar `ia-facil` para tutoriais evergreen com alta permanencia.
- Sexta: revisar `coche-electrico` para calculadoras, custo real e duvidas de compra.
- Domingo: pausar temas com baixa retencao e escalar temas com CTR/RPM crescentes.

## Indicadores De Gestao

- Page views por blog.
- Page RPM por artigo.
- Impressoes visiveis Active View.
- Cliques de afiliado por artigo.
- Scroll 75% e 90% nos artigos.
- Artigos com receita mas sem atualizacao nos ultimos 14 dias.

## Regras De Qualidade

- Aumentar receita sem reduzir experiencia de leitura.
- Nao colocar blocos manuais antes do primeiro paragrafo.
- Evitar excesso de anuncios em paginas legais, contato e ferramentas curtas.
- Priorizar conteudo util e atualizado; AdSense escala melhor com paginas que seguram leitura.
- Monitorar Lighthouse mobile quando ativar novos scripts de anuncios. Em 2026-05-14, home ficou em Performance 86 mobile e 98 desktop.
