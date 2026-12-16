/**
 * Core configuration for SearchPulse x402.
 */

export const SERVICE_ID = "searchpulse-x402";
export const SERVICE_NAME = "SearchPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://searchpulse.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/searchpulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/searchpulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/searchpulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.SEARCHPULSE_LICENSE_SECRET || "searchpulse-x402-agent-search-kit-secret-2026";

export const PRICING = {
  webSearchAtomic: "2000", // $0.002 USDC on Base
  techNewsAtomic: "2000", // $0.002 USDC on Base
  devQaAtomic: "3000", // $0.003 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const GOOGLE_NEWS_RSS_URL = "https://news.google.com/rss/search";
export const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";
export const HN_ALGOLIA_SEARCH_URL = "https://hn.algolia.com/api/v1/search";
export const HN_ALGOLIA_DATE_URL = "https://hn.algolia.com/api/v1/search_by_date";
export const DEVTO_ARTICLES_URL = "https://dev.to/api/articles";
export const LOBSTERS_NEWEST_URL = "https://lobste.rs/newest.json";
export const STACKEXCHANGE_SEARCH_URL = "https://api.stackexchange.com/2.3/search/advanced";
export const GITHUB_REPOS_SEARCH_URL = "https://api.github.com/search/repositories";

export const DEFAULT_WEB_QUERY = "x402 base usdc";
export const DEFAULT_NEWS_TOPIC = "ai agents";
export const DEFAULT_DEV_QUERY = "streamable http mcp";

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const SEARCHPULSE_GUIDES = [
  {
    slug: "zero-bloat-agent-web-search-without-api-keys",
    title: "Zero-Bloat Agent Web Search: Cutting 92% HTML Token Waste Without Monthly SERP Plans",
    description:
      "How autonomous AI agents replace $50-$250/mo SERP subscriptions and noisy HTML crawls with token-pruned Google News RSS, Wikipedia & HN JSON via x402.",
    summary:
      "Raw web scraping floods LLM context windows with navigation chrome, cookie banners, and duplicate syndication. Token-pruned search returns clean titles, citations, and crisp summaries in under 600 tokens.",
    faqs: [
      {
        q: "How does SearchPulse cut 90%+ of search token bloat?",
        a: "Instead of returning raw HTML pages or ad-heavy SERP blobs, SearchPulse normalizes Google News RSS, Wikipedia, and Hacker News into compact, deduplicated records with byte-savings telemetry.",
      },
      {
        q: "Does SearchPulse require Serper, Exa, or Brave API keys?",
        a: "No. SearchPulse queries open public feeds and APIs directly with zero user API keys and settles $0.002-$0.003 per call via Base USDC x402.",
      },
    ],
  },
  {
    slug: "exa-vs-serper-vs-searchpulse-x402",
    title: "Exa vs Serper vs SearchPulse x402: Cost & Latency for Autonomous Agents",
    description:
      "Compare prepaid monthly SERP API seats against pay-per-call $0.002 Base USDC search and local stdio MCP execution.",
    summary:
      "Monthly search retainers sit idle during low traffic and break on bursty agent swarms when prepaid credits exhaust. Pay-per-call x402 eliminates idle burn and card onboarding.",
    faqs: [
      {
        q: "When should an agent choose SearchPulse over monthly SERP APIs?",
        a: "Whenever an autonomous agent holds Base USDC, needs instant web/news/StackOverflow lookup without human credit card KYC, or wants deterministic token-budgeted JSON.",
      },
      {
        q: "Can developers self-host SearchPulse locally without per-call fees?",
        a: "Yes. Run npx -y github:gewenbo01-debug/searchpulse-x402 --stdio for local MCP or unlock the $19 8-file Agent Search Kit ZIP.",
      },
    ],
  },
  {
    slug: "multi-source-tech-news-pulse-for-ai-agents",
    title: "Aggregating Hacker News, Dev.to, Lobste.rs & Google News into One Agent Feed",
    description:
      "Combine HN Algolia velocity, Lobste.rs engineering threads, Dev.to posts, and Google News RSS with cross-source deduplication.",
    summary:
      "Single-source news bots miss breaking ecosystem shifts or repeat the same story five times from syndicated mirrors. Normalized URL and title fingerprinting keeps agent briefings high-signal.",
    faqs: [
      {
        q: "How are duplicate stories removed across sources?",
        a: "SearchPulse normalizes URLs (stripping UTM parameters) and computes token-sorted title fingerprints to merge syndications while preserving source citations.",
      },
      {
        q: "Can agents sort tech news by recency or relevance?",
        a: "Yes. Pass sort=date for breaking stories or sort=relevance (default) to blend engagement points with freshness.",
      },
    ],
  },
  {
    slug: "stackoverflow-and-github-dev-qa-for-coding-agents",
    title: "Grounded Engineering Q&A: Merging StackOverflow Accepted Answers with GitHub Repos",
    description:
      "Help coding agents verify API fixes using live StackOverflow accepted-answer flags, GitHub repository stars, and HN production threads.",
    summary:
      "Hallucinated package flags cost hours of CI debugging. Grounding coding agents with live StackOverflow accepted threads and active GitHub repositories cuts retry loops.",
    faqs: [
      {
        q: "What signals are included in /api/search/dev-qa?",
        a: "StackOverflow question scores, answer_count, is_answered/accepted_answer_id flags, GitHub star velocity, primary language, and Hacker News engineering discussions.",
      },
      {
        q: "Does SearchPulse filter out archived or low-signal repos?",
        a: "Results include stargazers_count, pushed_at timestamps, and archived flags so agents prioritize actively maintained codebases.",
      },
    ],
  },
  {
    slug: "mcp-and-x402-agent-search-integration",
    title: "Connecting SearchPulse x402 via Streamable HTTP MCP & Base USDC",
    description:
      "Wire 6 read-only annotated MCP search tools into Claude Desktop, Cursor, Cline, or autonomous Base USDC x402 pipelines.",
    summary:
      "SearchPulse exposes identical zero-bloat search primitives over HTTP x402, Streamable HTTP /mcp, and local npx --stdio CLI.",
    faqs: [
      {
        q: "Are all SearchPulse MCP tools read-only and annotated?",
        a: "Yes. All 6 tools declare readOnlyHint: true, destructiveHint: false, idempotentHint: true, and openWorldHint: true.",
      },
      {
        q: "What is inside the $19 SearchPulse Agent Search Kit?",
        a: "An 8-file zero-dependency Node.js + Python toolkit covering Google News RSS parsing, HN/StackOverflow/GitHub/Wikipedia search, deduplication, token pruning, and x402 client wrappers.",
      },
    ],
  },
];
