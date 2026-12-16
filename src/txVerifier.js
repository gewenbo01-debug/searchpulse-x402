/**
 * 5-Chain EVM USDC/USDT Transfer Verifier + HMAC-SHA256 Kit Token + Pure-Node ZIP Builder.
 */

import crypto from "node:crypto";
import { EVM_PAYMENT_CHAINS, LICENSE_SIGNING_SECRET, PAY_TO_ADDRESS, PRICING } from "./config.js";
import { buildSampleKitFiles, buildSearchPulseKitFiles } from "./kitFiles.js";

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZipBuffer(files = buildSearchPulseKitFiles(), rootDir = "searchpulse-agent-search-kit/") {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(`${rootDir}${file.name}`, "utf8");
    const dataBuf = Buffer.from(file.content, "utf8");
    const crc = crc32(dataBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x5421, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(dataBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(dataBuf.length, 20);
    central.writeUInt32LE(dataBuf.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, dataBuf);
    centralParts.push(central);
    offset += local.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

export function buildSampleZipBuffer() {
  return buildZipBuffer(buildSampleKitFiles(), "searchpulse-sample-kit/");
}

export function getKitManifest() {
  const files = buildSearchPulseKitFiles();
  return {
    kitName: "SearchPulse Agent Search Kit",
    version: "1.0.0",
    priceUsd: PRICING.kitUsd,
    totalFiles: files.length,
    totalLines: files.reduce((acc, f) => acc + f.content.split("\n").length, 0),
    files: files.map((f) => ({ name: f.name, bytes: Buffer.byteLength(f.content, "utf8") })),
  };
}

export function issueKitToken({ payer, chain, tokenSymbol, txHash, amountUsd }) {
  const payload = Buffer.from(
    JSON.stringify({ payer, chain, tokenSymbol, txHash, amountUsd, iat: Date.now() }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", LICENSE_SIGNING_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyKitToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return { valid: false, reason: "Malformed license token." };
  }
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", LICENSE_SIGNING_SECRET).update(payload).digest("base64url");
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return { valid: false, reason: "Invalid license signature." };
  }
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return { valid: true, claims };
  } catch {
    return { valid: false, reason: "Corrupted token claims." };
  }
}

export function extractMatchingStablecoinTransfer(receipt, chainConfig) {
  if (!receipt || receipt.status !== "0x1") return null;
  const targetTopic = `0x000000000000000000000000${PAY_TO_ADDRESS.slice(2).toLowerCase()}`;
  const tokens = chainConfig?.tokens || {};

  for (const log of receipt.logs || []) {
    const logAddr = String(log.address || "").toLowerCase();
    const topics = log.topics || [];
    if (String(topics[0] || "").toLowerCase() !== TRANSFER_TOPIC) continue;
    if (String(topics[2] || "").toLowerCase() !== targetTopic) continue;

    for (const [symbol, meta] of Object.entries(tokens)) {
      if (logAddr !== meta.address.toLowerCase()) continue;
      const raw = BigInt(log.data || "0x0");
      const divisor = 10n ** BigInt(meta.decimals);
      const whole = raw / divisor;
      const frac = raw % divisor;
      const amountUsd = Number(whole) + Number(frac) / Number(divisor);
      const payer = `0x${String(topics[1] || "").slice(-40)}`;
      return {
        tokenSymbol: symbol,
        payer,
        amountUsd,
        underpaid: raw < BigInt(PRICING.kitAtomic),
      };
    }
  }
  return null;
}

async function fetchReceipt(rpcUrl, txHash, fetchFn = fetch) {
  const res = await fetchFn(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] }),
    signal: AbortSignal.timeout(7000),
  });
  const json = await res.json();
  return json.result || null;
}

export async function verifyOnChainStablecoinOrder({ chain = "base", txHash = "", fetchFn = fetch }) {
  const chainKey = String(chain).toLowerCase().trim();
  const chainConfig = EVM_PAYMENT_CHAINS[chainKey];
  if (!chainConfig) {
    return { ok: false, status: 400, error: "Unsupported chain. Choose base, arbitrum, optimism, polygon, or ethereum." };
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(String(txHash).trim())) {
    return { ok: false, status: 400, error: "Invalid transaction hash (expected 0x + 64 hex chars)." };
  }

  let receipt = null;
  for (const rpcUrl of chainConfig.rpcUrls || [chainConfig.rpcUrl]) {
    try {
      receipt = await fetchReceipt(rpcUrl, txHash.trim(), fetchFn);
      if (receipt) break;
    } catch {
      // try fallback rpc
    }
  }

  if (!receipt) {
    return { ok: false, status: 404, error: "Transaction receipt not found or still pending on-chain." };
  }
  const match = extractMatchingStablecoinTransfer(receipt, chainConfig);
  if (!match) {
    return {
      ok: false,
      status: 402,
      error: `No USDC/USDT transfer to ${PAY_TO_ADDRESS} found in this transaction.`,
    };
  }
  if (match.underpaid) {
    return {
      ok: false,
      status: 402,
      error: `Received $${match.amountUsd.toFixed(2)} ${match.tokenSymbol}, but $${PRICING.kitUsd} is required.`,
    };
  }

  const token = issueKitToken({
    payer: match.payer,
    chain: chainKey,
    tokenSymbol: match.tokenSymbol,
    txHash: txHash.trim(),
    amountUsd: match.amountUsd,
  });

  return {
    ok: true,
    status: 200,
    chain: chainConfig.name,
    tokenSymbol: match.tokenSymbol,
    amountUsd: Number(match.amountUsd.toFixed(2)),
    payer: match.payer,
    downloadUrl: `/api/download-kit?token=${encodeURIComponent(token)}`,
    explorerUrl: `${chainConfig.explorer}${txHash.trim()}`,
  };
}
