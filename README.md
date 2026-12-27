# SearchPulse x402 · 零膨胀 AI 搜索与科技情报聚合引擎

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-searchpulse-x402-4d18e784/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-searchpulse-x402-4d18e784)

Zero-API-key, zero-bloat web news search, multi-source tech news pulse, and StackOverflow/GitHub engineering Q&A for AI agents via x402 Base USDC & MCP.

## Links

- **Live:** [searchpulse.psyverse.fun](https://searchpulse.psyverse.fun)
- **OpenAPI:** [searchpulse.psyverse.fun/openapi.json](https://searchpulse.psyverse.fun/openapi.json)
- **MCP Endpoint:** `https://searchpulse.psyverse.fun/mcp`
- **GitHub:** [github.com/gewenbo01-debug/searchpulse-x402](https://github.com/gewenbo01-debug/searchpulse-x402)
- **$59 Sovereign AI Bundle:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Endpoints

- `GET/POST /api/search/web` (`$0.002` Base USDC) — Deduplicated multi-source web news + Wikipedia + Hacker News search with token-pruned digest
- `GET/POST /api/search/tech-news` (`$0.002` Base USDC) — Real-time tech/AI pulse across HN Algolia, Google News Tech, Dev.to & Lobste.rs
- `GET/POST /api/search/dev-qa` (`$0.003` Base USDC) — StackOverflow accepted answers + GitHub repository rankings + HN engineering threads
- `GET /api/sample/web`, `/api/sample/tech-news`, `/api/sample/dev-qa` — Free calibrated schema samples
- `POST /mcp` — Streamable HTTP MCP (6 read-only annotated tools)

## CLI & Local `stdio` MCP

```bash
npx -y github:gewenbo01-debug/searchpulse-x402 --web "x402 base usdc"
npx -y github:gewenbo01-debug/searchpulse-x402 --news "ai agents"
npx -y github:gewenbo01-debug/searchpulse-x402 --dev "vercel edge middleware"
npx -y github:gewenbo01-debug/searchpulse-x402 --stdio
```

## Part of Psyverse

Part of the [Psyverse](https://psyverse.fun) & [AI for Money](https://ai-for-money.psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun/payment).
