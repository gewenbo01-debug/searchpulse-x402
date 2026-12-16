/**
 * Discovery descriptors for SearchPulse x402: /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  DEFAULT_DEV_QUERY,
  DEFAULT_NEWS_TOPIC,
  DEFAULT_WEB_QUERY,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleDevQa, getSampleTechNews, getSampleWebSearch } from "./searchEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "GET",
      url: `${baseUrl}/api/search/web`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Zero-bloat multi-source web news, Wikipedia & Hacker News search with deduplication and compact markdown digest ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.webSearchAtomic,
        "Zero-bloat web news, Wikipedia & HN search with token-savings telemetry ($0.002 Base USDC)",
        `${baseUrl}/api/search/web`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/search/tech-news`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Real-time multi-source tech & AI news pulse across HN Algolia, Google News RSS, Dev.to & Lobste.rs ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.techNewsAtomic,
        "Multi-source tech/AI news aggregator with cross-feed deduplication ($0.002 Base USDC)",
        `${baseUrl}/api/search/tech-news`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/search/dev-qa`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Grounded StackOverflow accepted-answer Q&A, GitHub repo star rankings & HN engineering threads ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.devQaAtomic,
        "StackOverflow accepted answers + GitHub repository rankings & HN threads ($0.003 Base USDC)",
        `${baseUrl}/api/search/dev-qa`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Zero-Bloat Agent Web Search, Tech News & Dev Q&A`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/web`,
    resources: [
      `${baseUrl}/api/search/web`,
      `${baseUrl}/api/search/tech-news`,
      `${baseUrl}/api/search/dev-qa`,
    ],
    accepts: endpoints[0].accepts,
    provider: {
      name: SERVICE_NAME,
      description:
        "Zero-API-key, token-pruned multi-source web search, tech news aggregator, and StackOverflow/GitHub engineering Q&A via Base USDC x402 or MCP.",
      ens: "gewenbo.eth",
      wallet: PAY_TO_ADDRESS,
      url: baseUrl,
      github: GITHUB_REPO_URL,
      paymentPortal: PAYMENT_PORTAL,
      bundleHub: HUB_URL,
    },
    mcp: {
      transport: "streamable-http",
      url: `${baseUrl}/mcp`,
      tools: [
        "search_web_zero_bloat",
        "search_tech_news",
        "search_dev_qa",
        "search_web_zero_bloat_paid",
        "search_tech_news_paid",
        "search_dev_qa_paid",
      ],
    },
    endpoints,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    id: `io.github.gewenbo01-debug/${SERVICE_ID}`,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key, zero-bloat web search, tech news pulse, and StackOverflow/GitHub dev Q&A MCP.",
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    registryName: `io.github.gewenbo01-debug/${SERVICE_ID}`,
    homepage: baseUrl,
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key, zero-bloat multi-source web news search, tech news aggregator, and StackOverflow/GitHub engineering Q&A via Base USDC x402 or MCP.",
      "x-guidance":
        "Use FREE /api/sample/web, /api/sample/tech-news, and /api/sample/dev-qa to inspect schemas. Use PAID /api/search/web ($0.002), /api/search/tech-news ($0.002), or /api/search/dev-qa ($0.003) via Base USDC x402.",
      contact: { name: "Gewenbo", url: PAYMENT_PORTAL },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "healthCheck",
          summary: "Service health & payment config",
          security: [],
          responses: { "200": { description: "Healthy service status" } },
        },
      },
      "/api/sample/web": {
        get: {
          operationId: "sampleWebSearch",
          summary: "Free zero-bloat web search sample",
          security: [],
          responses: {
            "200": {
              description: "Sample web search output",
              content: { "application/json": { example: getSampleWebSearch() } },
            },
          },
        },
      },
      "/api/sample/tech-news": {
        get: {
          operationId: "sampleTechNews",
          summary: "Free tech news pulse sample",
          security: [],
          responses: {
            "200": {
              description: "Sample tech news feed",
              content: { "application/json": { example: getSampleTechNews() } },
            },
          },
        },
      },
      "/api/sample/dev-qa": {
        get: {
          operationId: "sampleDevQa",
          summary: "Free StackOverflow & GitHub dev Q&A sample",
          security: [],
          responses: {
            "200": {
              description: "Sample dev Q&A output",
              content: { "application/json": { example: getSampleDevQa() } },
            },
          },
        },
      },
      "/api/search/web": {
        get: {
          operationId: "searchWebX402",
          summary: "Zero-bloat Google News RSS + Wikipedia + HN web search ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "q", in: "query", required: false, schema: { type: "string", default: DEFAULT_WEB_QUERY } },
            { name: "limit", in: "query", required: false, schema: { type: "string", default: "8" } },
            { name: "lang", in: "query", required: false, schema: { type: "string", default: "en" } },
          ],
          responses: {
            "200": {
              description: "Token-pruned multi-source search response",
              content: { "application/json": { example: getSampleWebSearch() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postSearchWebX402",
          summary: "Zero-bloat web search via POST ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    q: { type: "string", default: DEFAULT_WEB_QUERY },
                    limit: { type: "number", default: 8 },
                    lang: { type: "string", default: "en" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Token-pruned multi-source search response",
              content: { "application/json": { example: getSampleWebSearch() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/search/tech-news": {
        get: {
          operationId: "searchTechNewsX402",
          summary: "HN Algolia + Google News + Dev.to + Lobste.rs tech news pulse ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "topic", in: "query", required: false, schema: { type: "string", default: DEFAULT_NEWS_TOPIC } },
            { name: "limit", in: "query", required: false, schema: { type: "string", default: "10" } },
            { name: "sort", in: "query", required: false, schema: { type: "string", default: "relevance" } },
          ],
          responses: {
            "200": {
              description: "Deduplicated tech news pulse",
              content: { "application/json": { example: getSampleTechNews() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postSearchTechNewsX402",
          summary: "Tech news pulse via POST ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    topic: { type: "string", default: DEFAULT_NEWS_TOPIC },
                    limit: { type: "number", default: 10 },
                    sort: { type: "string", default: "relevance" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deduplicated tech news pulse",
              content: { "application/json": { example: getSampleTechNews() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/search/dev-qa": {
        get: {
          operationId: "searchDevQaX402",
          summary: "StackOverflow accepted answers + GitHub repos + HN engineering search ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          parameters: [
            { name: "q", in: "query", required: false, schema: { type: "string", default: DEFAULT_DEV_QUERY } },
            { name: "limit", in: "query", required: false, schema: { type: "string", default: "8" } },
            { name: "tag", in: "query", required: false, schema: { type: "string", default: "typescript" } },
          ],
          responses: {
            "200": {
              description: "Grounded StackOverflow & GitHub engineering search",
              content: { "application/json": { example: getSampleDevQa() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postSearchDevQaX402",
          summary: "Dev Q&A search via POST ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    q: { type: "string", default: DEFAULT_DEV_QUERY },
                    limit: { type: "number", default: 8 },
                    tag: { type: "string", default: "typescript" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Grounded StackOverflow & GitHub engineering search",
              content: { "application/json": { example: getSampleDevQa() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpEndpoint",
          summary: "Streamable HTTP MCP server (6 read-only tools)",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key, zero-bloat web news search, multi-source tech news aggregator, and StackOverflow/GitHub dev Q&A via x402 Base USDC & MCP.

## Base URL
${baseUrl}

## Paid x402 Endpoints (Base USDC eip155:8453)
- GET/POST ${baseUrl}/api/search/web ($0.002) — Deduplicated Google News RSS + Wikipedia + HN Algolia search with token-savings metrics
- GET/POST ${baseUrl}/api/search/tech-news ($0.002) — HN Algolia + Google News + Dev.to + Lobste.rs tech news pulse
- GET/POST ${baseUrl}/api/search/dev-qa ($0.003) — StackOverflow accepted-answer search + GitHub repos + HN engineering threads

## Free Endpoints & MCP
- GET ${baseUrl}/api/sample/web
- GET ${baseUrl}/api/sample/tech-news
- GET ${baseUrl}/api/sample/dev-qa
- POST ${baseUrl}/mcp (Streamable HTTP MCP · 6 read-only tools)
- GET ${baseUrl}/api/sample-kit (Free 2-file starter ZIP)

## $19 SearchPulse Agent Search Kit ZIP (8 production files)
Pay $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to ${PAY_TO_ADDRESS} (gewenbo.eth), or $19 via PayPal (https://paypal.me/gewenbo888/19), then verify txHash at POST ${baseUrl}/api/verify-tx.
Or unlock all kits in the $59 Sovereign AI Bundle at ${HUB_URL}.
`;
}
