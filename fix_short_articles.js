// dotenv removed

import { getAllArticles, saveAllArticles } from "./src/lib/article-store.js";

async function run() {
  const articles = await getAllArticles();
  let changed = 0;
  
  for (const article of articles) {
    const wordCount = article.content.join(" ").split(/\s+/).length;
    if (wordCount < 100 && article.status === "published") {
      console.log(`Quarantining: ${article.seoTitle} (${wordCount} words)`);
      article.status = "quarantine";
      changed++;
    }
  }

  if (changed > 0) {
    await saveAllArticles(articles);
    console.log(`Updated ${changed} articles to quarantine.`);
  } else {
    console.log("No articles needed quarantining.");
  }
}

run().catch(console.error).then(() => process.exit(0));
