# Installing SearchPulse x402 MCP Server

Add zero-API-key, token-pruned web search, tech news pulse, and StackOverflow/GitHub dev Q&A to Claude Desktop, Cursor, Cline, or any MCP client.

## Option 1: Remote Streamable HTTP (Zero Install)

```json
{
  "mcpServers": {
    "searchpulse": {
      "url": "https://searchpulse.psyverse.fun/mcp"
    }
  }
}
```

## Option 2: Local `stdio` via `npx`

```json
{
  "mcpServers": {
    "searchpulse": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/searchpulse-x402", "--stdio"]
    }
  }
}
```

## CLI Quick Test

```bash
npx -y github:gewenbo01-debug/searchpulse-x402 --web "x402 protocol"
npx -y github:gewenbo01-debug/searchpulse-x402 --news "llm pricing"
npx -y github:gewenbo01-debug/searchpulse-x402 --dev "nodejs streamable http mcp"
```
