/**
 * Production files bundled inside the $19 SearchPulse Agent Search Kit ZIP and free 2-file sample kit.
 */

export function buildSampleKitFiles() {
  return [
    {
      name: "README-SAMPLE.md",
      content: `# SearchPulse x402 — Sample Agent Search Starter

Live endpoint: https://searchpulse.psyverse.fun
Paid Base USDC routes ($0.002-$0.003):
- GET /api/search/web?q=x402+base+usdc ($0.002)
- GET /api/search/tech-news?topic=ai+agents ($0.002)
- GET /api/search/dev-qa?q=streamable+http+mcp ($0.003)

Run locally without per-call fees:
  npx -y github:gewenbo01-debug/searchpulse-x402 --stdio
`,
    },
    {
      name: "rss-dedupe-mini.mjs",
      content: `// Zero-dependency Google News RSS parser + title deduplicator
export async function searchNewsMini(query, limit = 5) {
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-US&gl=US&ceid=US:en";
  const xml = await (await fetch(url)).text();
  const seen = new Set();
  const items = [];
  for (const m of xml.matchAll(/<item>([\\s\\S]*?)<\\/item>/gi)) {
    const title = ((m[1].match(/<title>([\\s\\S]*?)<\\/title>/i) || [])[1] || "").replace(/<!\\[CDATA\\[|\\]\\]>/g, "").trim();
    const link = ((m[1].match(/<link>([\\s\\S]*?)<\\/link>/i) || [])[1] || "").trim();
    const key = title.toLowerCase().replace(/[^a-z0-9\\s]/g, "").slice(0, 48);
    if (!title || !link || seen.has(key)) continue;
    seen.add(key);
    items.push({ title, link });
    if (items.length >= limit) break;
  }
  return items;
}
`,
    },
  ];
}

export function buildSearchPulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# SearchPulse Agent Search Kit (v1.0)

Zero-dependency Node.js + Python toolkit for zero-bloat web search, tech news aggregation, StackOverflow/GitHub engineering Q&A, and Base USDC x402 integration.
Support & Full Bundle ($59): https://sovereign-ai.psyverse.fun · Payment Portal: https://psyverse.fun/payment
`,
    },
    {
      name: "searchpulse-web-client.mjs",
      content: `// Multi-source zero-key web search: Google News RSS + Wikipedia + HN Algolia
export async function searchWebZeroKey(query, limit = 8) {
  const [wiki, hn, xml] = await Promise.all([
    fetch("https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(query) + "&srlimit=3&format=json").then(r => r.json()),
    fetch("https://hn.algolia.com/api/v1/search?query=" + encodeURIComponent(query) + "&tags=story&hitsPerPage=6").then(r => r.json()),
    fetch("https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-US&gl=US&ceid=US:en").then(r => r.text()),
  ]);
  const out = [];
  for (const w of wiki?.query?.search || []) out.push({ source: "wikipedia", title: w.title, url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(w.title.replace(/ /g, "_")) });
  for (const h of hn?.hits || []) out.push({ source: "hn", title: h.title, url: h.url || "https://news.ycombinator.com/item?id=" + h.objectID, points: h.points || 0 });
  for (const m of xml.matchAll(/<item>([\\s\\S]*?)<\\/item>/gi)) {
    const title = ((m[1].match(/<title>([\\s\\S]*?)<\\/title>/i) || [])[1] || "").trim();
    const url = ((m[1].match(/<link>([\\s\\S]*?)<\\/link>/i) || [])[1] || "").trim();
    if (title && url) out.push({ source: "google_news", title, url });
  }
  return out.slice(0, limit);
}
`,
    },
    {
      name: "tech-news-deduper.mjs",
      content: `// Cross-source deduplication and token-budget pruning
export function dedupeStories(stories, maxItems = 10) {
  const seen = new Set();
  return stories.filter((item) => {
    const fp = String(item.title || "").toLowerCase().replace(/[^a-z0-9\\s]/g, " ").split(/\\s+/).filter((w) => w.length > 2).slice(0, 8).sort().join(" ");
    if (!fp || seen.has(fp)) return false;
    seen.add(fp);
    return true;
  }).slice(0, maxItems);
}
`,
    },
    {
      name: "dev-qa-grounder.mjs",
      content: `// Ground coding agents using StackOverflow accepted answers + GitHub stars
export async function searchDevQa(query, tag = "") {
  const soUrl = "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=" + encodeURIComponent(query) + (tag ? "&tagged=" + encodeURIComponent(tag) : "") + "&site=stackoverflow&pagesize=5";
  const ghUrl = "https://api.github.com/search/repositories?q=" + encodeURIComponent(query) + "&sort=stars&order=desc&per_page=5";
  const [so, gh] = await Promise.all([fetch(soUrl).then(r => r.json()), fetch(ghUrl, { headers: { "User-Agent": "SearchPulse-Kit" } }).then(r => r.json())]);
  return { stackOverflow: so.items || [], githubRepos: gh.items || [] };
}
`,
    },
    {
      name: "searchpulse-python.py",
      content: `import json, urllib.parse, urllib.request

def search_hn(query: str, limit: int = 5):
    url = f"https://hn.algolia.com/api/v1/search?query={urllib.parse.quote(query)}&tags=story&hitsPerPage={limit}"
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "SearchPulse-Kit"}), timeout=10) as r:
        return json.loads(r.read().decode("utf-8")).get("hits", [])
`,
    },
    {
      name: "x402-client-example.mjs",
      content: `// Call SearchPulse x402 endpoint and inspect PAYMENT-REQUIRED challenge
const res = await fetch("https://searchpulse.psyverse.fun/api/search/web?q=x402+base+usdc");
if (res.status === 402) {
  console.log("x402 challenge:", await res.json());
}
`,
    },
    {
      name: "mcp-config.json",
      content: `{
  "mcpServers": {
    "searchpulse": {
      "url": "https://searchpulse.psyverse.fun/mcp"
    }
  }
}
`,
    },
    {
      name: "token-pruner.mjs",
      content: `export function toCompactMarkdown(items) {
  return items.map((x, i) => (i + 1) + ". [" + x.title + "](" + x.url + ") — " + (x.snippet || "").slice(0, 140)).join("\\n");
}
`,
    },
  ];
}
