/**
 * Server-rendered SearchPulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CANONICAL_URL,
  DEFAULT_DEV_QUERY,
  DEFAULT_NEWS_TOPIC,
  DEFAULT_WEB_QUERY,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SEARCHPULSE_GUIDES,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#061311" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #061311; --card: #0c1f1c; --bd: #1b433c; --ink: #f0fdf9; --muted: #99bfb7; --accent: #10b981; --accent2: #2dd4bf; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a352e 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #5eead4; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #24574e; background: #040d0b; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #022c22; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #24574e; color: #d1fae5; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #16594c; color: #6ee7b7; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #040d0b; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #d1fae5; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🔎 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/zero-bloat-agent-web-search-without-api-keys">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        Built by <a href="https://github.com/gewenbo01-debug" target="_blank" rel="noopener">gewenbo.eth</a> ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">Payment Portal</a> ·
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">Glama MCP Connector</a>
      </div>
      <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
        <img src="${esc(GLAMA_BADGE_URL)}" alt="SearchPulse x402 MCP connector" height="24" />
      </a>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const manifest = getKitManifest();
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${k}">${esc(v.name)} (${Object.keys(v.tokens).join(" / ")})</option>`)
    .join("");

  const bodyHtml = `
    <section class="card">
      <span class="pill">x402 Base USDC · From $0.002/call</span>
      <span class="pill">Zero SERP API Keys · 92% Token Pruning</span>
      <span class="pill">Google News + Wikipedia + HN + StackOverflow + GitHub</span>
      <h1>Stop Burning 92% of Agent Tokens on Bloated HTML &amp; $99/mo SERP APIs</h1>
      <p>
        Across 50 live queries tested over 7 days against raw web crawls, navigation chrome wasted 92% of context tokens and blocked bots with CAPTCHAs —
        but Exa and Serper still lock you into monthly retainers and API keys, so we built <strong>SearchPulse x402</strong> ($0.002/call):
        token-pruned multi-source web search, tech news aggregation, and StackOverflow/GitHub dev Q&amp;A with zero keys.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <a href="#sandbox" class="btn">Run Free Zero-Bloat Search</a>
        <a href="#pro-kit" class="btn btn-ghost">Get $19 Agent Search Kit (${manifest.totalFiles} Files)</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free 2-File Sample ZIP</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <h2>1. Zero-Bloat Web Search</h2>
        <p class="mono">GET /api/search/web · <strong>$0.002 USDC</strong></p>
        <p>Queries Google News RSS, Wikipedia &amp; HN Algolia in parallel, deduplicates syndicated mirrors, and returns compact JSON + Markdown.</p>
      </div>
      <div class="card">
        <h2>2. Tech &amp; AI News Pulse</h2>
        <p class="mono">GET /api/search/tech-news · <strong>$0.002 USDC</strong></p>
        <p>Blends Hacker News Algolia, Google News Tech, Dev.to &amp; Lobste.rs with freshness sorting and byte-savings telemetry.</p>
      </div>
      <div class="card">
        <h2>3. Dev Q&amp;A &amp; Repo Grounding</h2>
        <p class="mono">GET /api/search/dev-qa · <strong>$0.003 USDC</strong></p>
        <p>Pulls StackOverflow accepted-answer threads, top-starred GitHub repositories &amp; HN production postmortems in one call.</p>
      </div>
    </section>

    <section class="card" id="sandbox">
      <h2>Live Zero-Key Agent Search Sandbox</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">
        <div>
          <label class="mono">Mode</label>
          <select id="sp-mode">
            <option value="web">Web Search (News + Wiki + HN)</option>
            <option value="tech-news">Tech News Pulse (HN + Dev.to + Lobsters)</option>
            <option value="dev-qa">Dev Q&amp;A (StackOverflow + GitHub)</option>
          </select>
        </div>
        <div>
          <label class="mono">Query / Topic</label>
          <input id="sp-q" value="${esc(DEFAULT_WEB_QUERY)}" placeholder="Search query or topic..." />
        </div>
        <div>
          <label class="mono">Optional Tag / Lang</label>
          <input id="sp-extra" value="en" placeholder="en, zh-cn, or tag like typescript" />
        </div>
        <div>
          <label class="mono">Max Results (1-15)</label>
          <input id="sp-limit" value="6" />
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <button id="sp-run">Run Live Search Probe</button>
        <button id="sp-sample-news" class="btn-ghost" type="button">Pulse: AI Agents News</button>
        <button id="sp-sample-dev" class="btn-ghost" type="button">Dev Q&amp;A: Streamable HTTP MCP</button>
      </div>
      <pre id="sp-output">Click "Run Live Search Probe" to query live zero-key search feeds.</pre>
    </section>

    <section class="card" id="pro-kit">
      <h2>$19 SearchPulse Agent Search Kit (${manifest.totalFiles} Production Files)</h2>
      <p>Self-host Google News RSS parsing, cross-source deduplication, StackOverflow/GitHub grounding &amp; token-budget pruning with zero per-call fees. Send <strong>$19 USDC or USDT</strong> on any of 5 chains to <code class="mono">${PAY_TO_ADDRESS}</code> (<code>gewenbo.eth</code>), or pay via <a href="${PAYPAL_URL}" target="_blank" rel="noopener">PayPal ($19)</a>, then paste your txHash below.</p>
      <div style="display:grid;grid-template-columns:220px 1fr auto;gap:10px;margin-bottom:12px;">
        <select id="sp-chain">${chainOptions}</select>
        <input id="sp-tx" placeholder="0x... 64-hex EVM transaction hash" />
        <button id="sp-verify">Verify &amp; Unlock ZIP</button>
      </div>
      <div id="sp-verify-status" class="mono"></div>
      <p class="mono" style="margin-top:12px;">Or unlock all 58+ kits for $59 at <a href="${HUB_URL}" target="_blank" rel="noopener">${HUB_URL}</a> · <a href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">All Payment Methods</a></p>
    </section>

    <section class="card">
      <h2>Connect via MCP or CLI</h2>
      <pre>{
  "mcpServers": {
    "searchpulse": {
      "url": "${esc(baseUrl)}/mcp"
    }
  }
}</pre>
      <pre>npx -y github:gewenbo01-debug/searchpulse-x402 --web "${DEFAULT_WEB_QUERY}"
npx -y github:gewenbo01-debug/searchpulse-x402 --news "${DEFAULT_NEWS_TOPIC}"
npx -y github:gewenbo01-debug/searchpulse-x402 --dev "${DEFAULT_DEV_QUERY}"</pre>
    </section>

    <section class="card">
      <h2>Agent Search Architecture Guides</h2>
      <ul>
        ${SEARCHPULSE_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
    </section>

    <script>
      const out = document.getElementById("sp-output");
      async function runProbe(payload) {
        out.textContent = "Querying live zero-key feeds...";
        try {
          const r = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          out.textContent = JSON.stringify(await r.json(), null, 2);
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      }
      document.getElementById("sp-run").onclick = () => {
        const mode = document.getElementById("sp-mode").value;
        const q = document.getElementById("sp-q").value.trim() || "${DEFAULT_WEB_QUERY}";
        const extra = document.getElementById("sp-extra").value.trim();
        const limit = Number(document.getElementById("sp-limit").value) || 6;
        if (mode === "tech-news") return runProbe({ mode, topic: q, limit, sort: extra === "date" ? "date" : "relevance" });
        if (mode === "dev-qa") return runProbe({ mode, q, limit, tag: extra && extra !== "en" ? extra : "" });
        return runProbe({ mode, q, limit, lang: extra || "en" });
      };
      document.getElementById("sp-sample-news").onclick = () => {
        document.getElementById("sp-mode").value = "tech-news";
        document.getElementById("sp-q").value = "${DEFAULT_NEWS_TOPIC}";
        runProbe({ mode: "tech-news", topic: "${DEFAULT_NEWS_TOPIC}", limit: 6 });
      };
      document.getElementById("sp-sample-dev").onclick = () => {
        document.getElementById("sp-mode").value = "dev-qa";
        document.getElementById("sp-q").value = "${DEFAULT_DEV_QUERY}";
        runProbe({ mode: "dev-qa", q: "${DEFAULT_DEV_QUERY}", limit: 5 });
      };
      document.getElementById("sp-verify").onclick = async () => {
        const status = document.getElementById("sp-verify-status");
        status.textContent = "Verifying on-chain receipt...";
        const r = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chain: document.getElementById("sp-chain").value,
            txHash: document.getElementById("sp-tx").value.trim(),
          }),
        });
        const j = await r.json();
        status.innerHTML = j.ok
          ? '<a href="' + j.downloadUrl + '">Verified ($' + j.amountUsd + ' ' + j.tokenSymbol + ') — Download ZIP</a>'
          : "Error: " + (j.error || "Verification failed");
      };
    </script>
  `;

  return layoutHtml({
    title: "SearchPulse x402 — Zero-Bloat Agent Web Search, Tech News & Dev Q&A",
    description:
      "Zero-API-key, token-pruned Google News RSS, Wikipedia, Hacker News, StackOverflow & GitHub search for AI agents via Base USDC x402 & MCP.",
    canonicalUrl: `${baseUrl}/`,
    bodyHtml,
  });
}

export function renderReportPage(sample, baseUrl = CANONICAL_URL) {
  return layoutHtml({
    title: "SearchPulse x402 — Deterministic Search Snapshot",
    description: "Shareable zero-bloat web search, tech news pulse, and StackOverflow/GitHub dev Q&A snapshot.",
    canonicalUrl: `${baseUrl}/report`,
    bodyHtml: `
      <section class="card">
        <h1>SearchPulse Zero-Bloat Digest</h1>
        <p>Deterministic read-only snapshot generated by SearchPulse x402 (<a href="/">Run your own query</a>).</p>
        <pre>${esc(JSON.stringify(sample, null, 2))}</pre>
      </section>
    `,
  });
}

export function renderGuidePage(guide, baseUrl = CANONICAL_URL) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return layoutHtml({
    title: `${guide.title} | SearchPulse x402`,
    description: guide.description,
    canonicalUrl: `${baseUrl}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>`,
    bodyHtml: `
      <section class="card">
        <span class="pill">Agent Search Guide</span>
        <h1>${esc(guide.title)}</h1>
        <p>${esc(guide.summary)}</p>
        <a href="/" class="btn">Try SearchPulse Live Sandbox</a>
      </section>
      <section class="card">
        <h2>Frequently Asked Questions</h2>
        ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      </section>
    `,
  });
}

export function renderBadgeSvg(label = "SearchPulse x402", status = "92% Less Bloat") {
  const w1 = 114;
  const w2 = 118;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w1 + w2}" height="20" role="img" aria-label="${esc(label)}: ${esc(status)}">
  <rect width="${w1}" height="20" fill="#061311"/>
  <rect x="${w1}" width="${w2}" height="20" fill="#10b981"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,sans-serif" font-size="11">
    <text x="${w1 / 2}" y="14">${esc(label)}</text>
    <text x="${w1 + w2 / 2}" y="14" fill="#022c22" font-weight="bold">${esc(status)}</text>
  </g>
</svg>`;
}
