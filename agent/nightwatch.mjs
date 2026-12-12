#!/usr/bin/env node
/* NightWatch — an autonomous duty officer for Solana's long tail.
   One run = one patrol: perceive live CoinGecko on-chain data, compare it
   with its own memory, decide what is worth waking a human for, write the
   journal. Scheduled by .github/workflows/nightwatch.yml; also runnable
   by hand:  node agent/nightwatch.mjs
   It never trades, never holds a wallet, and never invents a number. */
import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const { normalizePool, includedMap, dedupePools, patrol, usd, pct } = createRequire(import.meta.url)("./engine.js");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : null; };
const DATA = arg("--data-dir") || join(ROOT, "data");
const REPORTS = arg("--reports-dir") || join(ROOT, "reports");

/* CoinGecko gates on-chain endpoints behind a key (keyless = HTTP 401,
   verified 12 Dec 2026). With COINGECKO_API_KEY set, every call goes to
   the CoinGecko API; keyless, the same data is read via GeckoTerminal,
   CoinGecko's on-chain product, with the identical schema. */
function api() {
  const key = process.env.COINGECKO_API_KEY || "";
  const tier = process.env.COINGECKO_TIER || "demo";
  if (key && tier === "pro") return { cg: "https://pro-api.coingecko.com/api/v3", onchain: "https://pro-api.coingecko.com/api/v3/onchain", headers: { "x-cg-pro-api-key": key }, via: "CoinGecko API (pro key)" };
  if (key) return { cg: "https://api.coingecko.com/api/v3", onchain: "https://api.coingecko.com/api/v3/onchain", headers: { "x-cg-demo-api-key": key }, via: "CoinGecko API (demo key)" };
  return { cg: "https://api.coingecko.com/api/v3", onchain: "https://api.geckoterminal.com/api/v2", headers: {}, via: "GeckoTerminal (CoinGecko on-chain, keyless)" };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJSON(url, tries = 0) {
  const r = await fetch(url, { headers: { accept: "application/json", "user-agent": "NightWatch/1.0", ...api().headers } });
  if (r.status === 429 && tries < 3) { await sleep(5000 * (tries + 1)); return getJSON(url, tries + 1); }
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json();
}
async function readJSON(path, fallback) {
  try { return JSON.parse(await readFile(path, "utf8")); } catch { return fallback; }
}

async function perceive() {
  const a = api(), pools = [], endpoints = [];
  const routes = [
    [`${a.onchain}/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1`, "trending"],
    [`${a.onchain}/networks/solana/trending_pools?include=base_token,quote_token,dex&page=2`, "trending"],
    [`${a.onchain}/networks/solana/new_pools?include=base_token,quote_token,dex&page=1`, "new"],
  ];
  for (const [url, source] of routes) {
    const d = await getJSON(url);
    endpoints.push(url.replace(a.onchain, a.onchain.includes("geckoterminal") ? "geckoterminal/v2" : "coingecko/onchain"));
    pools.push(...(d.data || []).map((p) => normalizePool(p, includedMap(d), source)));
    await sleep(1500); // stay polite on the keyless quota
  }
  let sol = null;
  try {
    const d = await getJSON(`${a.cg}/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true`);
    sol = { usd: d.solana.usd, change24h: d.solana.usd_24h_change };
    endpoints.push("coingecko/simple/price?ids=solana");
  } catch (e) { console.error("SOL reference unavailable:", e.message); }
  return { pools: dedupePools(pools), raw: pools.length, sol, endpoints, via: a.via };
}

function report(run) {
  const lines = [
    `# NightWatch patrol — ${run.at}`,
    ``,
    `Scanned **${run.scanned}** Solana pools (${run.raw} records before de-duplication). ` +
    `**${run.escalated.length}** worth waking you for, **${run.suppressed.length}** suppressed with reasons, **${run.quiet}** quiet.` +
    (run.sol ? ` SOL ${usd(run.sol.usd)} (${pct(run.sol.change24h)} 24h).` : ""),
    ``, `Data by CoinGecko API, read via ${run.via}. Monitoring only — not financial advice, no trades, no wallet.`, ``,
  ];
  if (!run.escalated.length) lines.push(`## Nothing worth waking you for`, ``, `The long tail was loud, but nothing cleared the policy. That is a result, not a failure.`, ``);
  for (const i of run.escalated) {
    lines.push(`## ${i.symbol} — ${i.headline} (score ${i.score}/100)`, ``,
      `${i.poolName} on ${i.dex || "Solana DEX"} · price ${usd(i.price)} · reserve ${usd(i.reserve)} · mint \`${i.mint}\``, ``,
      ...i.signals.map((s) => `- **${s.label}** (+${s.points}): ${s.evidence}`), ``,
      `Decision: ${i.reason}.`, ``);
  }
  if (run.suppressed.length) {
    lines.push(`## Suppressed, and why`, ``, `| Token | Score | Headline | Why it stayed quiet |`, `|---|---:|---|---|`,
      ...run.suppressed.map((i) => `| ${i.symbol} | ${i.score} | ${i.headline} | ${i.reason} |`), ``);
  }
  return lines.join("\n");
}

const now = Date.now();
const state = await readJSON(join(DATA, "state.json"), { pools: {}, alerts: {} });
const seen = await perceive();
const policy = {};
if (process.env.NIGHTWATCH_WAKE_SCORE) policy.wakeScore = +process.env.NIGHTWATCH_WAKE_SCORE;
if (process.env.NIGHTWATCH_MIN_RESERVE) policy.minReserveUsd = +process.env.NIGHTWATCH_MIN_RESERVE;
if (process.env.NIGHTWATCH_MAX_ALERTS) policy.maxAlerts = +process.env.NIGHTWATCH_MAX_ALERTS;
const result = patrol(seen.pools, state, policy, now);
const run = {
  at: new Date(now).toISOString(), via: seen.via, endpoints: seen.endpoints, sol: seen.sol,
  raw: seen.raw, scanned: result.scanned, quiet: result.quiet, policy: result.policy,
  memoryBefore: Object.keys(state.pools).length,
  escalated: result.escalated, suppressed: result.suppressed,
};
await mkdir(DATA, { recursive: true }); await mkdir(REPORTS, { recursive: true });
const journal = await readJSON(join(DATA, "journal.json"), []);
journal.unshift({ at: run.at, scanned: run.scanned, quiet: run.quiet, sol: run.sol,
  escalated: run.escalated.map(({ symbol, mint, score, headline }) => ({ symbol, mint, score, headline })),
  suppressed: run.suppressed.length });
await writeFile(join(DATA, "latest.json"), JSON.stringify(run, null, 1));
await writeFile(join(DATA, "journal.json"), JSON.stringify(journal.slice(0, 200), null, 1));
await writeFile(join(DATA, "state.json"), JSON.stringify(result.nextState, null, 1));
await writeFile(join(REPORTS, "latest.md"), report(run));
console.log(`NightWatch ${run.at}: scanned ${run.scanned}, escalated ${run.escalated.length} [${run.escalated.map((i) => i.symbol + " " + i.score).join(", ")}], suppressed ${run.suppressed.length}, quiet ${run.quiet}`);
