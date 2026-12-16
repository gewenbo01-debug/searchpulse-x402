#!/usr/bin/env node
/**
 * SearchPulse x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL, DEFAULT_DEV_QUERY, DEFAULT_NEWS_TOPIC, DEFAULT_WEB_QUERY } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";
import {
  getSampleDevQa,
  getSampleTechNews,
  getSampleWebSearch,
  runDevQaSearch,
  runTechNewsPulse,
  runWebSearch,
} from "../src/searchEngine.js";

function runStdioMcp() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const res = await handleMcpRequest(rpc, { baseUrl: CANONICAL_URL, headers: {} });
      if (res !== null) process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--stdio")) {
    runStdioMcp();
    return;
  }

  if (args.includes("--sample")) {
    console.log(
      JSON.stringify(
        {
          web: getSampleWebSearch(),
          techNews: getSampleTechNews(),
          devQa: getSampleDevQa(),
        },
        null,
        2
      )
    );
    return;
  }

  const webIdx = args.indexOf("--web");
  if (webIdx >= 0) {
    const q = args[webIdx + 1] || DEFAULT_WEB_QUERY;
    console.log(JSON.stringify(await runWebSearch({ q, limit: 6 }), null, 2));
    return;
  }

  const newsIdx = args.indexOf("--news");
  if (newsIdx >= 0) {
    const topic = args[newsIdx + 1] || DEFAULT_NEWS_TOPIC;
    console.log(JSON.stringify(await runTechNewsPulse({ topic, limit: 6 }), null, 2));
    return;
  }

  const devIdx = args.indexOf("--dev");
  if (devIdx >= 0) {
    const q = args[devIdx + 1] || DEFAULT_DEV_QUERY;
    console.log(JSON.stringify(await runDevQaSearch({ q, limit: 6 }), null, 2));
    return;
  }

  console.log(`SearchPulse x402 CLI (${CANONICAL_URL})
Usage:
  searchpulse-x402 --sample
  searchpulse-x402 --web "x402 base usdc"
  searchpulse-x402 --news "ai agents"
  searchpulse-x402 --dev "streamable http mcp"
  searchpulse-x402 --stdio`);
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
});
