/**
 * Streamable HTTP & stdio MCP Server for SearchPulse x402.
 */

import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  getSampleDevQa,
  getSampleTechNews,
  getSampleWebSearch,
  runDevQaSearch,
  runTechNewsPulse,
  runWebSearch,
  validateDevQaParams,
  validateTechNewsParams,
  validateWebParams,
} from "./searchEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "search_web_zero_bloat",
    description:
      "Search live Google News RSS, Wikipedia & Hacker News with deduplication and token-bloat pruning (or pass sample=true).",
    annotations: {
      title: "Zero-Bloat Multi-Source Web Search",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", minLength: 2, maxLength: 160, description: "Search query string" },
        limit: { type: "integer", minimum: 1, maximum: 15, description: "Max deduplicated results (default 8)" },
        lang: { type: "string", pattern: "^[a-z]{2}(-[a-z]{2})?$", description: "Language code (e.g. en, zh-cn)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "search_tech_news",
    description:
      "Aggregate real-time tech & AI stories across Hacker News Algolia, Google News Tech, Dev.to & Lobste.rs (or pass sample=true).",
    annotations: {
      title: "Multi-Source Tech & AI News Pulse",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topic: { type: "string", minLength: 2, maxLength: 160, description: "Topic or keyword (e.g. ai agents, rust, x402)" },
        limit: { type: "integer", minimum: 1, maximum: 15, description: "Max deduplicated stories (default 10)" },
        sort: { type: "string", enum: ["relevance", "date"], description: "Sort by relevance or newest date" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "search_dev_qa",
    description:
      "Search StackOverflow accepted answers, GitHub repositories by stars & Hacker News engineering threads (or pass sample=true).",
    annotations: {
      title: "StackOverflow & GitHub Dev Q&A Search",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", minLength: 2, maxLength: 160, description: "Engineering error or library query" },
        limit: { type: "integer", minimum: 1, maximum: 15, description: "Max items per source (default 8)" },
        tag: { type: "string", minLength: 1, maxLength: 32, description: "Optional language/framework tag" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "search_web_zero_bloat_paid",
    description:
      "Paid x402 endpoint ($0.002 Base USDC): zero-bloat web news, Wikipedia & HN search with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Zero-Bloat Web Search (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", minLength: 2, maxLength: 160 },
        limit: { type: "integer", minimum: 1, maximum: 15 },
        lang: { type: "string", pattern: "^[a-z]{2}(-[a-z]{2})?$" },
      },
    },
  },
  {
    name: "search_tech_news_paid",
    description:
      "Paid x402 endpoint ($0.002 Base USDC): multi-source tech news pulse with deduplication & SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Tech News Pulse (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topic: { type: "string", minLength: 2, maxLength: 160 },
        limit: { type: "integer", minimum: 1, maximum: 15 },
        sort: { type: "string", enum: ["relevance", "date"] },
      },
    },
  },
  {
    name: "search_dev_qa_paid",
    description:
      "Paid x402 endpoint ($0.003 Base USDC): StackOverflow accepted answers + GitHub repos + HN threads with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid Dev Q&A Search (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", minLength: 2, maxLength: 160 },
        limit: { type: "integer", minimum: 1, maximum: 15 },
        tag: { type: "string", minLength: 1, maxLength: 32 },
      },
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function toolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError,
  };
}

async function runPaidMcpTool({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const resourceUrl = `${baseUrl}${pathname}`;
  const paymentPayload = extractPaymentHeader(headers);
  if (!paymentPayload) {
    return toolResult(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }), true);
  }
  const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  if (!settled.ok) {
    return toolResult(
      {
        ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }),
        verificationFailedReason: settled.reason,
      },
      true
    );
  }
  const out = await runner();
  return toolResult({ ...out, x402_settlement: settled.settlement }, false);
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }
  const { id = null, method, params = {} } = rpc;

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params?.protocolVersion || "2025-03-26",
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
        capabilities: { tools: { listChanged: false } },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    try {
      if (name === "search_web_zero_bloat") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleWebSearch()) };
        const chk = validateWebParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runWebSearch(args)) };
      }

      if (name === "search_tech_news") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleTechNews()) };
        const chk = validateTechNewsParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runTechNewsPulse(args)) };
      }

      if (name === "search_dev_qa") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleDevQa()) };
        const chk = validateDevQaParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        return { jsonrpc: "2.0", id, result: toolResult(await runDevQaSearch(args)) };
      }

      if (name === "search_web_zero_bloat_paid") {
        const chk = validateWebParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/search/web",
          amountAtomic: PRICING.webSearchAtomic,
          description: "Zero-bloat multi-source web search ($0.002 Base USDC)",
          runner: () => runWebSearch(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "search_tech_news_paid") {
        const chk = validateTechNewsParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/search/tech-news",
          amountAtomic: PRICING.techNewsAtomic,
          description: "Multi-source tech & AI news pulse ($0.002 Base USDC)",
          runner: () => runTechNewsPulse(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "search_dev_qa_paid") {
        const chk = validateDevQaParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/search/dev-qa",
          amountAtomic: PRICING.devQaAtomic,
          description: "StackOverflow & GitHub dev Q&A search ($0.003 Base USDC)",
          runner: () => runDevQaSearch(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
    } catch (err) {
      return { jsonrpc: "2.0", id, result: toolResult({ error: err?.message || String(err) }, true) };
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
