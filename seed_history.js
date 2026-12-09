const fs = require('fs');

async function seed() {
  // SECURITY (2026-12-09): the original file had a hardcoded ADMIN_SECRET here.
  // It was removed during reconstruction because the repo is public — set it via
  // ADMIN_SECRET in .env.local instead, and rotate the old value before any deploy.
  const secret = process.env.ADMIN_SECRET || '';
  console.log('⏳ Gerando novos artigos via IA (Isso pode levar alguns minutos)...');
  
  let totalCreated = 0;
  // Fazer 4 chamadas para gerar até 20 artigos novos (5 por vez para evitar timeout)
  for(let i = 0; i < 4; i++) {
    console.log(`Lote ${i + 1}/4 em andamento...`);
    try {
      const res = await fetch('http://127.0.0.1:3000/api/automation/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${secret}`
        },
        body: JSON.stringify({ maxPerRun: 5, respectDailyLimits: false })
      });
      
      const data = await res.json();
      if (data.articles) {
        console.log(`✅ Lote ${i + 1} concluiu: ${data.articles.length} artigos gerados.`);
        totalCreated += data.articles.length;
      }
      
      // Se não gerar nenhum, provavelmente o RSS não tem mais notícias novas
      if (data.articles && data.articles.length === 0) {
        console.log('Sem novas notícias nas fontes RSS no momento.');
        break; 
      }
    } catch(err) {
      console.log('Erro no lote:', err.message);
    }
  }

  console.log(`\n✨ Total de novos artigos criados hoje: ${totalCreated}`);
  console.log('📅 Embaralhando datas de publicação para simular histórico de 60 dias...');
  
  const file = 'data/articles.json';
  const articles = JSON.parse(fs.readFileSync(file, 'utf8'));
  
  const now = new Date();
  articles.forEach((article, idx) => {
    // Espalha os artigos de forma aleatória nos últimos 60 dias
    const daysAgo = Math.floor(Math.random() * 60);
    const date = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
    const isoDate = date.toISOString().split('T')[0];
    
    article.publishedAt = isoDate;
    article.updatedAt = isoDate;
  });
  
  // Ordena do mais novo para o mais antigo para manter o banco arrumado
  articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  
  fs.writeFileSync(file, JSON.stringify(articles, null, 2));
  console.log('✅ Tudo pronto! Histórico criado com sucesso.');
}

seed();
