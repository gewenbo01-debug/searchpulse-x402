/**
 * Zero-API-key, zero-bloat multi-source web search, tech news pulse, and dev Q&A engine.
 */

import crypto from "node:crypto";
import {
  DEFAULT_DEV_QUERY,
  DEFAULT_NEWS_TOPIC,
  DEFAULT_WEB_QUERY,
  DEVTO_ARTICLES_URL,
  GITHUB_REPOS_SEARCH_URL,
  GOOGLE_NEWS_RSS_URL,
  HN_ALGOLIA_DATE_URL,
  HN_ALGOLIA_SEARCH_URL,
  LOBSTERS_NEWEST_URL,
  STACKEXCHANGE_SEARCH_URL,
  WIKIPEDIA_API_URL,
} from "./config.js";

const CONTROL_CHARS_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;

export function sanitizeQuery(raw, fallback = DEFAULT_WEB_QUERY) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return { ok: true, query: fallback };
  }
  const q = String(raw).trim();
  if (CONTROL_CHARS_RE.test(q)) {
    return { ok: false, error: "Query contains invalid control characters." };
  }
  if (q.length < 2 || q.length > 160) {
    return { ok: false, error: "Query length must be between 2 and 160 characters." };
  }
  return { ok: true, query: q };
}

export function sanitizeLimit(raw, def = 8, max = 15) {
  if (raw === undefined || raw === null || raw === "") return { ok: true, limit: def };
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > max) {
    return { ok: false, error: `limit must be an integer between 1 and ${max}.` };
  }
  return { ok: true, limit: n };
}

export function validateWebParams(params = {}) {
  const qChk = sanitizeQuery(params.q ?? params.query, DEFAULT_WEB_QUERY);
  if (!qChk.ok) return qChk;
  const lChk = sanitizeLimit(params.limit, 8, 15);
  if (!lChk.ok) return lChk;
  const lang = String(params.lang || "en").trim().toLowerCase();
  if (!/^[a-z]{2}(-[a-z]{2})?$/.test(lang)) {
    return { ok: false, error: "lang must be an ISO language code such as en or zh-cn." };
  }
  return { ok: true, query: qChk.query, limit: lChk.limit, lang };
}

export function validateTechNewsParams(params = {}) {
  const qChk = sanitizeQuery(params.topic ?? params.q ?? params.query, DEFAULT_NEWS_TOPIC);
  if (!qChk.ok) return qChk;
  const lChk = sanitizeLimit(params.limit, 10, 15);
  if (!lChk.ok) return lChk;
  const sort = String(params.sort || "relevance").trim().toLowerCase();
  if (sort !== "relevance" && sort !== "date") {
    return { ok: false, error: "sort must be 'relevance' or 'date'." };
  }
  return { ok: true, topic: qChk.query, limit: lChk.limit, sort };
}

export function validateDevQaParams(params = {}) {
  const qChk = sanitizeQuery(params.q ?? params.query, DEFAULT_DEV_QUERY);
  if (!qChk.ok) return qChk;
  const lChk = sanitizeLimit(params.limit, 8, 15);
  if (!lChk.ok) return lChk;
  const tag = String(params.tag || "").trim().toLowerCase();
  if (tag && !/^[a-z0-9.+#_-]{1,32}$/.test(tag)) {
    return { ok: false, error: "tag must be 1-32 safe characters (e.g. typescript, python, node.js)." };
  }
  return { ok: true, query: qChk.query, limit: lChk.limit, tag };
}

export function decodeHtmlEntities(input = "") {
  return String(input)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseGoogleNewsRss(xml = "", maxItems = 10) {
  const items = [];
  const itemMatches = String(xml).matchAll(/<item>([\s\S]*?)<\/item>/gi);
  for (const m of itemMatches) {
    if (items.length >= maxItems) break;
    const block = m[1];
    const titleRaw = (block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "";
    const linkRaw = (block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || "";
    const pubDateRaw = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || "";
    const sourceRaw = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || "";
    const descRaw = (block.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] || "";

    const title = decodeHtmlEntities(titleRaw);
    const url = decodeHtmlEntities(linkRaw);
    const source = decodeHtmlEntities(sourceRaw) || "Google News";
    const snippet = decodeHtmlEntities(descRaw).slice(0, 220);
    const publishedAt = pubDateRaw ? new Date(pubDateRaw.trim()).toISOString() : null;

    if (!title || !url) continue;
    items.push({
      source: "google_news_rss",
      publisher: source,
      title,
      url,
      snippet: snippet && snippet !== title ? snippet : `${source} report: ${title}`,
      publishedAt,
      score: 65,
    });
  }
  return items;
}

export function normalizeDedupeKey(title = "", url = "") {
  const normUrl = String(url)
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/[?#].*$/, "")
    .replace(/\/$/, "");
  const normTitle = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 8)
    .sort()
    .join(" ");
  return normTitle || normUrl;
}

export function dedupeAndPrune(results, limit = 8) {
  const seen = new Set();
  const deduped = [];
  for (const r of results) {
    const key = normalizeDedupeKey(r.title, r.url);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(r);
    if (deduped.length >= limit) break;
  }
  return deduped;
}

function buildCompactMarkdown(title, items) {
  const lines = [`# ${title}`];
  items.forEach((item, idx) => {
    const meta = item.publisher || item.source || "web";
    const pts = item.points ? ` · ${item.points} pts` : "";
    lines.push(`${idx + 1}. [${item.title}](${item.url}) (${meta}${pts}) — ${(item.snippet || "").slice(0, 140)}`);
  });
  return lines.join("\n");
}

function computeReceipt(payload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

function buildBloatMetrics(rawBytesEstimate, resultPayload) {
  const prunedBytes = Buffer.byteLength(JSON.stringify(resultPayload), "utf8");
  const safeRaw = Math.max(rawBytesEstimate, prunedBytes + 1200);
  const savingsPct = Number((((safeRaw - prunedBytes) / safeRaw) * 100).toFixed(1));
  return {
    rawSourceBytes: safeRaw,
    prunedPayloadBytes: prunedBytes,
    estimatedTokens: Math.ceil(prunedBytes / 4),
    tokenSavingsPct: savingsPct,
  };
}

async function safeFetchJson(url, fetchFn, timeoutMs = 6000) {
  const res = await fetchFn(url, {
    headers: {
      "User-Agent": "SearchPulse-x402/1.0 (+https://searchpulse.psyverse.fun)",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  const text = await res.text();
  return { json: JSON.parse(text), rawBytes: Buffer.byteLength(text, "utf8") };
}

async function safeFetchText(url, fetchFn, timeoutMs = 6000) {
  const res = await fetchFn(url, {
    headers: {
      "User-Agent": "SearchPulse-x402/1.0 (+https://searchpulse.psyverse.fun)",
      Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  const text = await res.text();
  return { text, rawBytes: Buffer.byteLength(text, "utf8") };
}

export async function runWebSearch(params = {}, fetchFn = fetch) {
  const chk = validateWebParams(params);
  if (!chk.ok) throw new Error(chk.error);
  const { query, limit, lang } = chk;

  const hl = lang === "zh-cn" ? "zh-CN" : "en-US";
  const gl = lang === "zh-cn" ? "CN" : "US";
  const ceid = lang === "zh-cn" ? "CN:zh-Hans" : "US:en";
  const gnewsUrl = `${GOOGLE_NEWS_RSS_URL}?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
  const wikiUrl = `${WIKIPEDIA_API_URL}?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=3&format=json`;
  const hnUrl = `${HN_ALGOLIA_SEARCH_URL}?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=6`;

  const [gnewsRes, wikiRes, hnRes] = await Promise.allSettled([
    safeFetchText(gnewsUrl, fetchFn),
    safeFetchJson(wikiUrl, fetchFn),
    safeFetchJson(hnUrl, fetchFn),
  ]);

  let rawBytes = 0;
  const sourcesOk = [];
  const sourceErrors = [];
  const collected = [];

  if (wikiRes.status === "fulfilled") {
    sourcesOk.push("wikipedia");
    rawBytes += wikiRes.value.rawBytes;
    for (const row of wikiRes.value.json?.query?.search || []) {
      collected.push({
        source: "wikipedia",
        publisher: "Wikipedia",
        title: row.title,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(row.title || "").replace(/ /g, "_"))}`,
        snippet: decodeHtmlEntities(row.snippet || "").slice(0, 220),
        publishedAt: row.timestamp || null,
        score: 85,
      });
    }
  } else {
    sourceErrors.push({ source: "wikipedia", error: wikiRes.reason?.message || "failed" });
  }

  if (hnRes.status === "fulfilled") {
    sourcesOk.push("hacker_news");
    rawBytes += hnRes.value.rawBytes;
    for (const hit of hnRes.value.json?.hits || []) {
      const title = hit.title || hit.story_title;
      if (!title) continue;
      collected.push({
        source: "hacker_news",
        publisher: "Hacker News",
        title,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        snippet: `${hit.points || 0} points · ${hit.num_comments || 0} comments by ${hit.author || "anon"}`,
        publishedAt: hit.created_at || null,
        points: hit.points || 0,
        comments: hit.num_comments || 0,
        score: Math.min(99, 60 + Math.round((hit.points || 0) / 10)),
      });
    }
  } else {
    sourceErrors.push({ source: "hacker_news", error: hnRes.reason?.message || "failed" });
  }

  if (gnewsRes.status === "fulfilled") {
    sourcesOk.push("google_news_rss");
    rawBytes += gnewsRes.value.rawBytes;
    collected.push(...parseGoogleNewsRss(gnewsRes.value.text, limit));
  } else {
    sourceErrors.push({ source: "google_news_rss", error: gnewsRes.reason?.message || "failed" });
  }

  if (sourcesOk.length === 0) {
    throw new Error("All upstream search providers timed out or failed.");
  }

  collected.sort((a, b) => (b.score || 0) - (a.score || 0));
  const results = dedupeAndPrune(collected, limit);
  const compactMarkdown = buildCompactMarkdown(`Web Search: ${query}`, results);
  const core = {
    engine: "SearchPulse x402 Web Search",
    query,
    lang,
    resultCount: results.length,
    sourcesQueried: sourcesOk,
    sourceErrors,
    results,
    compactMarkdown,
    generatedAt: new Date().toISOString(),
  };
  const bloatMetrics = buildBloatMetrics(rawBytes, core);
  return {
    ...core,
    bloatMetrics,
    auditReceipt: computeReceipt({ query, results: results.map((r) => r.url), bloatMetrics }),
  };
}

export async function runTechNewsPulse(params = {}, fetchFn = fetch) {
  const chk = validateTechNewsParams(params);
  if (!chk.ok) throw new Error(chk.error);
  const { topic, limit, sort } = chk;

  const hnBase = sort === "date" ? HN_ALGOLIA_DATE_URL : HN_ALGOLIA_SEARCH_URL;
  const hnUrl = `${hnBase}?query=${encodeURIComponent(topic)}&tags=story&hitsPerPage=8`;
  const gnewsUrl = `${GOOGLE_NEWS_RSS_URL}?q=${encodeURIComponent(`${topic} tech`)}&hl=en-US&gl=US&ceid=US:en`;
  const devtoTag = topic.toLowerCase().replace(/[^a-z0-9]/g, "") || "ai";
  const devtoUrl = `${DEVTO_ARTICLES_URL}?tag=${encodeURIComponent(devtoTag)}&per_page=6`;

  const [hnRes, gnewsRes, devtoRes, lobstersRes] = await Promise.allSettled([
    safeFetchJson(hnUrl, fetchFn),
    safeFetchText(gnewsUrl, fetchFn),
    safeFetchJson(devtoUrl, fetchFn),
    safeFetchJson(LOBSTERS_NEWEST_URL, fetchFn),
  ]);

  let rawBytes = 0;
  const sourcesOk = [];
  const sourceErrors = [];
  const collected = [];
  const topicWords = topic
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  if (hnRes.status === "fulfilled") {
    sourcesOk.push("hacker_news");
    rawBytes += hnRes.value.rawBytes;
    for (const hit of hnRes.value.json?.hits || []) {
      if (!hit.title) continue;
      collected.push({
        source: "hacker_news",
        publisher: "Hacker News",
        title: hit.title,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        snippet: `${hit.points || 0} pts · ${hit.num_comments || 0} comments`,
        publishedAt: hit.created_at || null,
        points: hit.points || 0,
        score: Math.min(100, 65 + Math.round((hit.points || 0) / 8)),
      });
    }
  } else {
    sourceErrors.push({ source: "hacker_news", error: hnRes.reason?.message || "failed" });
  }

  if (gnewsRes.status === "fulfilled") {
    sourcesOk.push("google_news_rss");
    rawBytes += gnewsRes.value.rawBytes;
    collected.push(...parseGoogleNewsRss(gnewsRes.value.text, 6));
  } else {
    sourceErrors.push({ source: "google_news_rss", error: gnewsRes.reason?.message || "failed" });
  }

  if (devtoRes.status === "fulfilled" && Array.isArray(devtoRes.value.json)) {
    sourcesOk.push("dev_to");
    rawBytes += devtoRes.value.rawBytes;
    for (const art of devtoRes.value.json) {
      collected.push({
        source: "dev_to",
        publisher: "DEV Community",
        title: art.title,
        url: art.url,
        snippet: decodeHtmlEntities(art.description || "").slice(0, 200),
        publishedAt: art.published_at || null,
        points: art.public_reactions_count || 0,
        score: Math.min(95, 55 + Math.round((art.public_reactions_count || 0) / 5)),
      });
    }
  } else if (devtoRes.status === "rejected") {
    sourceErrors.push({ source: "dev_to", error: devtoRes.reason?.message || "failed" });
  }

  if (lobstersRes.status === "fulfilled" && Array.isArray(lobstersRes.value.json)) {
    sourcesOk.push("lobsters");
    rawBytes += lobstersRes.value.rawBytes;
    for (const item of lobstersRes.value.json) {
      const hay = `${item.title || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
      if (topicWords.length > 0 && !topicWords.some((w) => hay.includes(w))) continue;
      collected.push({
        source: "lobsters",
        publisher: "Lobste.rs",
        title: item.title,
        url: item.url || item.short_id_url,
        snippet: `Tags: ${(item.tags || []).join(", ")} · ${item.score || 0} pts`,
        publishedAt: item.created_at || null,
        points: item.score || 0,
        score: Math.min(96, 62 + Number(item.score || 0)),
      });
    }
  } else if (lobstersRes.status === "rejected") {
    sourceErrors.push({ source: "lobsters", error: lobstersRes.reason?.message || "failed" });
  }

  if (sourcesOk.length === 0) {
    throw new Error("All tech news feeds failed.");
  }

  if (sort === "date") {
    collected.sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
  } else {
    collected.sort((a, b) => (b.score || 0) - (a.score || 0));
  }

  const stories = dedupeAndPrune(collected, limit);
  const compactMarkdown = buildCompactMarkdown(`Tech News Pulse: ${topic}`, stories);
  const core = {
    engine: "SearchPulse x402 Tech News Pulse",
    topic,
    sort,
    storyCount: stories.length,
    sourcesQueried: sourcesOk,
    sourceErrors,
    stories,
    compactMarkdown,
    generatedAt: new Date().toISOString(),
  };
  const bloatMetrics = buildBloatMetrics(rawBytes, core);
  return {
    ...core,
    bloatMetrics,
    auditReceipt: computeReceipt({ topic, stories: stories.map((s) => s.url), bloatMetrics }),
  };
}

export async function runDevQaSearch(params = {}, fetchFn = fetch) {
  const chk = validateDevQaParams(params);
  if (!chk.ok) throw new Error(chk.error);
  const { query, limit, tag } = chk;

  const soTag = tag ? `&tagged=${encodeURIComponent(tag)}` : "";
  const soUrl = `${STACKEXCHANGE_SEARCH_URL}?order=desc&sort=relevance&q=${encodeURIComponent(query)}${soTag}&site=stackoverflow&pagesize=6`;
  const ghQuery = tag ? `${query} language:${tag}` : query;
  const ghUrl = `${GITHUB_REPOS_SEARCH_URL}?q=${encodeURIComponent(ghQuery)}&sort=stars&order=desc&per_page=5`;
  const hnUrl = `${HN_ALGOLIA_SEARCH_URL}?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=4`;

  const [soRes, ghRes, hnRes] = await Promise.allSettled([
    safeFetchJson(soUrl, fetchFn),
    safeFetchJson(ghUrl, fetchFn),
    safeFetchJson(hnUrl, fetchFn),
  ]);

  let rawBytes = 0;
  const sourcesOk = [];
  const sourceErrors = [];
  const stackOverflow = [];
  const githubRepos = [];
  const hnThreads = [];

  if (soRes.status === "fulfilled") {
    sourcesOk.push("stackoverflow");
    rawBytes += soRes.value.rawBytes;
    for (const item of soRes.value.json?.items || []) {
      stackOverflow.push({
        title: decodeHtmlEntities(item.title),
        url: item.link,
        isAnswered: Boolean(item.is_answered),
        hasAcceptedAnswer: Boolean(item.accepted_answer_id),
        score: item.score || 0,
        answerCount: item.answer_count || 0,
        tags: item.tags || [],
      });
    }
  } else {
    sourceErrors.push({ source: "stackoverflow", error: soRes.reason?.message || "failed" });
  }

  if (ghRes.status === "fulfilled") {
    sourcesOk.push("github");
    rawBytes += ghRes.value.rawBytes;
    for (const repo of ghRes.value.json?.items || []) {
      githubRepos.push({
        fullName: repo.full_name,
        url: repo.html_url,
        description: decodeHtmlEntities(repo.description || "").slice(0, 180),
        stars: repo.stargazers_count || 0,
        language: repo.language || null,
        archived: Boolean(repo.archived),
        pushedAt: repo.pushed_at || null,
      });
    }
  } else {
    sourceErrors.push({ source: "github", error: ghRes.reason?.message || "failed" });
  }

  if (hnRes.status === "fulfilled") {
    sourcesOk.push("hacker_news");
    rawBytes += hnRes.value.rawBytes;
    for (const hit of hnRes.value.json?.hits || []) {
      if (!hit.title) continue;
      hnThreads.push({
        title: hit.title,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        points: hit.points || 0,
        comments: hit.num_comments || 0,
      });
    }
  } else {
    sourceErrors.push({ source: "hacker_news", error: hnRes.reason?.message || "failed" });
  }

  if (sourcesOk.length === 0) {
    throw new Error("All dev Q&A providers failed.");
  }

  const soSlice = stackOverflow.slice(0, limit);
  const ghSlice = githubRepos.slice(0, limit);
  const hnSlice = hnThreads.slice(0, limit);
  const core = {
    engine: "SearchPulse x402 Dev Q&A",
    query,
    tag: tag || null,
    sourcesQueried: sourcesOk,
    sourceErrors,
    stackOverflow: soSlice,
    githubRepos: ghSlice,
    hnThreads: hnSlice,
    acceptedAnswerRate: soSlice.length
      ? Number((soSlice.filter((q) => q.hasAcceptedAnswer).length / soSlice.length).toFixed(2))
      : 0,
    generatedAt: new Date().toISOString(),
  };
  const bloatMetrics = buildBloatMetrics(rawBytes, core);
  return {
    ...core,
    bloatMetrics,
    auditReceipt: computeReceipt({ query, soCount: soSlice.length, ghCount: ghSlice.length }),
  };
}

export function getSampleWebSearch() {
  return {
    engine: "SearchPulse x402 Web Search",
    query: DEFAULT_WEB_QUERY,
    lang: "en",
    resultCount: 3,
    sourcesQueried: ["wikipedia", "hacker_news", "google_news_rss"],
    sourceErrors: [],
    results: [
      {
        source: "hacker_news",
        publisher: "Hacker News",
        title: "HTTP 402 Payment Required for Autonomous AI Agents on Base USDC",
        url: "https://searchpulse.psyverse.fun/guides/zero-bloat-agent-web-search-without-api-keys",
        snippet: "142 points · 38 comments · Pay-per-call x402 eliminates monthly SERP keys",
        publishedAt: "2026-12-16T18:00:00.000Z",
        points: 142,
        comments: 38,
        score: 74,
      },
      {
        source: "google_news_rss",
        publisher: "Tech Dispatch",
        title: "Base Mainnet USDC Micropayments Power Zero-Key Agent Tooling",
        url: "https://sovereign-ai.psyverse.fun",
        snippet: "Autonomous agents verify x402 PAYMENT-REQUIRED headers and settle $0.002 calls.",
        publishedAt: "2026-12-16T16:30:00.000Z",
        score: 65,
      },
      {
        source: "wikipedia",
        publisher: "Wikipedia",
        title: "HTTP 402",
        url: "https://en.wikipedia.org/wiki/List_of_HTTP_status_codes#4xx_client_errors",
        snippet: "402 Payment Required: reserved for digital payment systems and micropayment protocols.",
        publishedAt: "2026-12-15T00:00:00.000Z",
        score: 85,
      },
    ],
    compactMarkdown:
      "# Web Search: x402 base usdc\n1. [HTTP 402 Payment Required for Autonomous AI Agents on Base USDC](https://searchpulse.psyverse.fun/guides/zero-bloat-agent-web-search-without-api-keys) (Hacker News · 142 pts)\n2. [Base Mainnet USDC Micropayments Power Zero-Key Agent Tooling](https://sovereign-ai.psyverse.fun) (Tech Dispatch)\n3. [HTTP 402](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes#4xx_client_errors) (Wikipedia)",
    generatedAt: "2026-12-16T19:55:00.000Z",
    bloatMetrics: {
      rawSourceBytes: 124800,
      prunedPayloadBytes: 1180,
      estimatedTokens: 295,
      tokenSavingsPct: 99.1,
    },
    auditReceipt: "sample-searchpulse-web-receipt-001",
  };
}

export function getSampleTechNews() {
  return {
    engine: "SearchPulse x402 Tech News Pulse",
    topic: DEFAULT_NEWS_TOPIC,
    sort: "relevance",
    storyCount: 3,
    sourcesQueried: ["hacker_news", "google_news_rss", "dev_to", "lobsters"],
    sourceErrors: [],
    stories: [
      {
        source: "hacker_news",
        publisher: "Hacker News",
        title: "Token-Pruned Search & MCP Connectors Cut Agent Context Bloat by 92%",
        url: "https://searchpulse.psyverse.fun",
        snippet: "184 pts · 44 comments",
        publishedAt: "2026-12-16T19:00:00.000Z",
        points: 184,
        score: 88,
      },
      {
        source: "dev_to",
        publisher: "DEV Community",
        title: "Shipping Streamable HTTP MCP Tools With Read-Only Annotations",
        url: "https://mcp-shield.psyverse.fun",
        snippet: "Practical checklist for zero-dependency Node.js MCP endpoints and x402 settlement.",
        publishedAt: "2026-12-16T15:10:00.000Z",
        points: 62,
        score: 67,
      },
      {
        source: "lobsters",
        publisher: "Lobste.rs",
        title: "Deterministic RSS + JSON Distillation for Offline Agent Pipelines",
        url: "https://agentread.psyverse.fun",
        snippet: "Tags: ai, web · 31 pts",
        publishedAt: "2026-12-16T12:00:00.000Z",
        points: 31,
        score: 93,
      },
    ],
    compactMarkdown:
      "# Tech News Pulse: ai agents\n1. [Token-Pruned Search & MCP Connectors Cut Agent Context Bloat by 92%](https://searchpulse.psyverse.fun) (Hacker News · 184 pts)",
    generatedAt: "2026-12-16T19:55:00.000Z",
    bloatMetrics: {
      rawSourceBytes: 148200,
      prunedPayloadBytes: 1090,
      estimatedTokens: 273,
      tokenSavingsPct: 99.3,
    },
    auditReceipt: "sample-searchpulse-news-receipt-001",
  };
}

export function getSampleDevQa() {
  return {
    engine: "SearchPulse x402 Dev Q&A",
    query: DEFAULT_DEV_QUERY,
    tag: "typescript",
    sourcesQueried: ["stackoverflow", "github", "hacker_news"],
    sourceErrors: [],
    stackOverflow: [
      {
        title: "How to handle Streamable HTTP JSON-RPC notifications in Node.js MCP servers",
        url: "https://stackoverflow.com/questions/79500001/streamable-http-mcp-nodejs",
        isAnswered: true,
        hasAcceptedAnswer: true,
        score: 42,
        answerCount: 3,
        tags: ["node.js", "typescript", "mcp"],
      },
    ],
    githubRepos: [
      {
        fullName: "gewenbo01-debug/searchpulse-x402",
        url: "https://github.com/gewenbo01-debug/searchpulse-x402",
        description: "Zero-key, zero-bloat web search, tech news & StackOverflow/GitHub MCP + x402 server.",
        stars: 18,
        language: "JavaScript",
        archived: false,
        pushedAt: "2026-12-16T19:50:00.000Z",
      },
    ],
    hnThreads: [
      {
        title: "Designing Streamable HTTP MCP Servers With 402-First Payment Gates",
        url: "https://x402-kit.psyverse.fun",
        points: 76,
        comments: 19,
      },
    ],
    acceptedAnswerRate: 1,
    generatedAt: "2026-12-16T19:55:00.000Z",
    bloatMetrics: {
      rawSourceBytes: 64200,
      prunedPayloadBytes: 980,
      estimatedTokens: 245,
      tokenSavingsPct: 98.5,
    },
    auditReceipt: "sample-searchpulse-devqa-receipt-001",
  };
}
