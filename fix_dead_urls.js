const fs = require('fs');
const deadUrls = require('./dead_urls.json');

const fallbacks = [
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1600&q=82",
  "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1600&q=82",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=82",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=82",
  "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=1600&q=82",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1600&q=82"
];

let articles = fs.readFileSync('data/articles.json', 'utf8');
let pool = fs.readFileSync('src/lib/image-pool.ts', 'utf8');

let replacedCount = 0;

deadUrls.forEach((dead, i) => {
  const fallback = fallbacks[i % fallbacks.length];
  
  if (articles.includes(dead)) {
    articles = articles.split(dead).join(fallback);
    replacedCount++;
  }
  
  const deadIdMatch = dead.match(/photo-[\w-]+/);
  const fallbackIdMatch = fallback.match(/photo-[\w-]+/);
  
  if (deadIdMatch && fallbackIdMatch) {
    if (pool.includes(deadIdMatch[0])) {
      pool = pool.split(deadIdMatch[0]).join(fallbackIdMatch[0]);
      replacedCount++;
    }
  }
});

fs.writeFileSync('data/articles.json', articles);
fs.writeFileSync('src/lib/image-pool.ts', pool);

console.log(`Replaced dead URLs. Total replacements: ${replacedCount}`);
