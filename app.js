"use strict";
/* NightWatch dashboard. Reads the scheduled agent's own journal, and can
   run a live patrol in the browser with the identical engine file
   (agent/engine.js). A live patrol does not write the journal — only the
   scheduled agent does that, and the UI says so. */
const $ = (s) => document.querySelector(s);
const { normalizePool, includedMap, dedupePools, patrol, usd, pct } = window.NightWatch;
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let current = null, agentState = { pools: {}, alerts: {} };

function api() {
  const key = localStorage.getItem("nightwatch_cg_key") || "";
  const tier = localStorage.getItem("nightwatch_cg_tier") || "demo";
  if (key && tier === "pro") return { cg: "https://pro-api.coingecko.com/api/v3", onchain: "https://pro-api.coingecko.com/api/v3/onchain", headers: { "x-cg-pro-api-key": key }, via: "CoinGecko API (your pro key)" };
  if (key) return { cg: "https://api.coingecko.com/api/v3", onchain: "https://api.coingecko.com/api/v3/onchain", headers: { "x-cg-demo-api-key": key }, via: "CoinGecko API (your demo key)" };
  return { cg: "https://api.coingecko.com/api/v3", onchain: "https://api.geckoterminal.com/api/v2", headers: {}, via: "GeckoTerminal (CoinGecko on-chain, keyless)" };
}
async function getJSON(url, retried) {
  const r = await fetch(url, { headers: { accept: "application/json", ...api().headers } });
  if (r.status === 429 && !retried) { await new Promise((x) => setTimeout(x, 5000)); return getJSON(url, true); }
  if (r.status === 429) throw new Error("Rate limit (HTTP 429). Wait a minute or add your own CoinGecko key — NightWatch will not fake a patrol.");
  if (!r.ok) throw new Error(`Data request failed (HTTP ${r.status}).`);
  return r.json();
}
const when = (iso) => new Date(iso).toLocaleString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

function render(run, label) {
  current = run;
  $("#top-meta").textContent = `${label} · ${when(run.at)} · ${run.via}`;
  $("#hero-story").innerHTML = [
    [run.scanned, "Solana pools scanned", ""],
    [run.escalated.length, "worth waking you for", "hot"],
    [run.suppressed.length, "suppressed, with reasons", ""],
    [run.quiet, run.sol ? `quiet · SOL ${usd(run.sol.usd)} (${pct(run.sol.change24h)} 24h)` : "quiet", ""],
  ].map(([n, s, c]) => `<div class="stat ${c}"><b>${n}</b><span>${esc(s)}</span></div>`).join("");
  $("#escalated-title").textContent = run.escalated.length ? "Worth waking you for" : "Nothing worth waking you for";
  $("#escalated").innerHTML = run.escalated.length ? run.escalated.map(card).join("")
    : `<div class="empty">The long tail was loud, but nothing cleared the policy on this patrol. That is a result, not a failure — the suppressed log below shows what was considered.</div>`;
  $("#suppressed").innerHTML = run.suppressed.length ? `<table><thead><tr><th>Token</th><th class="num">Score</th><th>Headline</th><th>Why it stayed quiet</th></tr></thead><tbody>${
    run.suppressed.map((i) => `<tr><td><strong>${esc(i.symbol)}</strong><br><span class="reason">${usd(i.reserve)} reserve</span></td><td class="num">${i.score}</td><td>${esc(i.headline)}</td><td class="reason">${esc(i.reason)}</td></tr>`).join("")
  }</tbody></table>` : `<div class="empty">Nothing was suppressed on this patrol.</div>`;
}
function card(i) {
  const bonus = i.credibility ?? (i.reserve >= 500000 ? 10 : i.reserve >= 100000 ? 6 : 0);
  const raw = i.signals.reduce((n, s) => n + s.points, 0) + bonus;
  return `<article class="card">
    <h3>${esc(i.symbol)}</h3><p class="headline">${esc(i.headline)}</p>
    <div class="score"><b>${i.score}</b><span>/ 100${raw > 100 ? ` (signals ${raw}, capped)` : ""}${bonus ? ` · includes +${bonus} deep-pool credibility` : ""}</span></div>
    <div class="meter"><i style="width:${i.score}%"></i></div>
    <p class="meta">${esc(i.poolName)} on ${esc(i.dex || "Solana DEX")} · ${usd(i.price)} · reserve ${usd(i.reserve)} · 1h ${pct(i.change.h1)} · 24h ${pct(i.change.h24)}<br>
    mint ${esc(i.mint)}<br><a href="https://www.geckoterminal.com/solana/pools/${encodeURIComponent(i.pool)}" target="_blank" rel="noopener">pool on GeckoTerminal</a> · <a href="https://solscan.io/token/${encodeURIComponent(i.mint)}" target="_blank" rel="noopener">mint on Solscan</a></p>
    <ul class="signals">${i.signals.map((s) => `<li><span class="pts">+${s.points}</span><b>${esc(s.label)}</b><span class="ev">${esc(s.evidence)}</span></li>`).join("")}</ul>
    <p class="decision">Decision: ${esc(i.reason)}.</p>
  </article>`;
}
function renderJournal(rows) {
  $("#journal").innerHTML = rows.length ? rows.slice(0, 12).map((r) => `<div class="journal-row">
    <time>${esc(when(r.at))}</time>
    <div>${r.escalated.length ? r.escalated.map((i) => `<span class="pill">${esc(i.symbol)} <b>${i.score}</b></span>`).join("") : "<span class='reason'>quiet night — nothing escalated</span>"}</div>
    <div class="reason">${r.scanned} scanned · ${r.suppressed} suppressed · ${r.quiet} quiet</div></div>`).join("")
    : `<div class="empty">No scheduled patrol has been journalled yet.</div>`;
}

async function livePatrol() {
  const btn = $("#live-btn"); btn.disabled = true;
  $("#status").textContent = "Patrolling live CoinGecko on-chain data…";
  try {
    const a = api(), pools = [];
    for (const [path, source] of [
      ["/networks/solana/trending_pools?include=base_token,quote_token,dex&page=1", "trending"],
      ["/networks/solana/trending_pools?include=base_token,quote_token,dex&page=2", "trending"],
      ["/networks/solana/new_pools?include=base_token,quote_token,dex&page=1", "new"],
    ]) {
      const d = await getJSON(a.onchain + path);
      pools.push(...(d.data || []).map((p) => normalizePool(p, includedMap(d), source)));
      await new Promise((x) => setTimeout(x, 1200));
    }
    const mint = $("#p-mint").value.trim();
    if (mint) {
      const d = await getJSON(`${a.onchain}/networks/solana/tokens/${encodeURIComponent(mint)}?include=top_pools`);
      const info = { ["solana_" + mint]: d.data.attributes };
      pools.push(...(d.included || []).filter((i) => i.type === "pool").map((p) => normalizePool(p, info, "watchlist")).filter((p) => p.mint === mint));
    }
    let sol = null;
    try { const d = await getJSON(`${a.cg}/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true`); sol = { usd: d.solana.usd, change24h: d.solana.usd_24h_change }; } catch {}
    const policy = { wakeScore: +$("#p-wake").value, minReserveUsd: +$("#p-reserve").value, maxAlerts: +$("#p-max").value, cooldownHours: +$("#p-cooldown").value };
    const state = $("#p-fresh").checked ? { pools: agentState.pools || {}, alerts: {} } : agentState;
    const now = Date.now(), r = patrol(dedupePools(pools), state, policy, now);
    render({ at: new Date(now).toISOString(), via: a.via, sol, scanned: r.scanned, quiet: r.quiet, policy: r.policy, escalated: r.escalated, suppressed: r.suppressed }, "Live patrol in your browser (not journalled)");
    $("#status").textContent = "Live patrol done. Only the scheduled agent writes the journal.";
  } catch (e) { $("#status").textContent = e.message; }
  btn.disabled = false;
}

$("#live-btn").addEventListener("click", livePatrol);
$("#copy-btn").addEventListener("click", async () => {
  if (!current) return;
  const text = `NightWatch patrol ${current.at}: scanned ${current.scanned} Solana pools, ${current.escalated.length} worth waking you for, ${current.suppressed.length} suppressed with reasons, ${current.quiet} quiet.\n` +
    current.escalated.map((i) => `- ${i.symbol} (${i.score}/100) ${i.headline}: ${i.signals[0].evidence}`).join("\n") +
    `\nData by CoinGecko API. Monitoring only, not financial advice.`;
  await navigator.clipboard.writeText(text);
  $("#status").textContent = "Brief copied.";
});
$("#k-save").addEventListener("click", () => {
  localStorage.setItem("nightwatch_cg_key", $("#k-key").value.trim());
  localStorage.setItem("nightwatch_cg_tier", $("#k-tier").value);
  $("#status").textContent = "Key saved in this browser only.";
});

(async () => {
  try {
    const [latest, journal, state] = await Promise.all([
      fetch("data/latest.json").then((r) => { if (!r.ok) throw new Error("no journal yet"); return r.json(); }),
      fetch("data/journal.json").then((r) => r.ok ? r.json() : []),
      fetch("data/state.json").then((r) => r.ok ? r.json() : { pools: {}, alerts: {} }),
    ]);
    agentState = state;
    render(latest, "Latest agent patrol");
    renderJournal(journal);
  } catch {
    $("#hero-story").innerHTML = `<div class="empty">The agent's journal could not be loaded. Run a live patrol instead — no numbers will be invented meanwhile.</div>`;
    renderJournal([]);
  }
})();
