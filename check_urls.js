const fs = require("fs");
const https = require("https");

const articlesData = JSON.parse(fs.readFileSync("./data/articles.json", "utf-8"));
const urls = new Set();

for (const article of articlesData) {
  if (article.heroImage && article.heroImage.includes("unsplash.com")) {
    urls.add(article.heroImage);
  }
}

const urlList = Array.from(urls);
console.log(`Checking ${urlList.length} unique URLs...`);

async function checkUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode >= 400) {
        console.log(`[DEAD] ${url} - Status: ${res.statusCode}`);
        resolve(url);
      } else {
        // console.log(`[OK] ${url}`);
        resolve(null);
      }
    }).on("error", (err) => {
      console.log(`[ERROR] ${url} - ${err.message}`);
      resolve(url);
    });
  });
}

async function main() {
  const deadUrls = [];
  // batch requests to not get rate limited
  for (let i = 0; i < urlList.length; i += 10) {
    const batch = urlList.slice(i, i + 10);
    const results = await Promise.all(batch.map(checkUrl));
    deadUrls.push(...results.filter(Boolean));
  }
  
  console.log(`Found ${deadUrls.length} dead URLs.`);
  fs.writeFileSync("dead_urls.json", JSON.stringify(deadUrls, null, 2));
}

main();
