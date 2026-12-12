"use strict";
/* NightWatch engine — the agent's brain, shared verbatim by the scheduled
   Node agent (agent/nightwatch.mjs) and the dashboard's live patrol.
   Pure decisions only: no I/O, no clock of its own, no invented numbers.
   Every signal carries the exact evidence that produced it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NightWatch = factory();
})(typeof self !== "undefined" ? self : this, function () {

  const DEFAULT_POLICY = {
    minReserveUsd: 10000,   // pools thinner than this never wake anyone
    wakeScore: 55,          // incident score needed to escalate
    maxAlerts: 5,           // hard cap per patrol — restraint is the product
    cooldownHours: 6,       // same mint stays quiet unless it gets much worse
    escalationJump: 15,     // score jump that breaks a cooldown
  };

  const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : null; };
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function usd(n) {
    if (n == null || !isFinite(n)) return "—";
    const a = Math.abs(n);
    if (a >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (a >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (a >= 1e4) return "$" + Math.round(n).toLocaleString("en-US");
    if (a >= 100) return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
    if (a >= 1) return "$" + n.toFixed(2);
    if (a > 0) return "$" + n.toPrecision(3);
    return "$0";
  }
  const pct = (n, d = 1) => n == null || !isFinite(n) ? "—" : (n > 0 ? "+" : "") + n.toFixed(d) + "%";

  /* One CoinGecko/GeckoTerminal on-chain pool record -> flat pool object. */
  function normalizePool(item, included, source) {
    const a = item.attributes || {}, rel = item.relationships || {};
    const baseId = (rel.base_token && rel.base_token.data && rel.base_token.data.id) || "";
    const info = (included || {})[baseId] || {};
    const tx = (w) => { const t = (a.transactions || {})[w] || {}; return { buys: t.buys || 0, sells: t.sells || 0, traders: t.unique_traders || 0 }; };
    const pc = a.price_change_percentage || {}, vol = a.volume_usd || {};
    return {
      mint: baseId.replace(/^solana_/, ""),
      symbol: info.symbol || (a.name || "?").split(" / ")[0],
      name: info.name || (a.name || "?").split(" / ")[0],
      pool: a.address, poolName: a.name || "",
      dex: (rel.dex && rel.dex.data && rel.dex.data.id) || "",
      createdAt: a.pool_created_at || null,
      price: num(a.base_token_price_usd), fdv: num(a.fdv_usd),
      reserve: num(a.reserve_in_usd),
      change: { h1: num(pc.h1), h6: num(pc.h6), h24: num(pc.h24) },
      volume: { h1: num(vol.h1), h6: num(vol.h6), h24: num(vol.h24) },
      tx: { h1: tx("h1"), h24: tx("h24") },
      sources: [source],
    };
  }
  const includedMap = (d) => { const m = {}; for (const i of d.included || []) m[i.id] = i.attributes; return m; };

  /* Same mint seen in trending + new: keep the deepest pool, merge sources. */
  function dedupePools(pools) {
    const by = new Map();
    for (const p of pools) {
      if (!p.mint || !p.pool || p.price == null || p.reserve == null) continue;
      const old = by.get(p.mint);
      if (!old) { by.set(p.mint, p); continue; }
      const keep = p.reserve > old.reserve ? p : old, drop = keep === p ? old : p;
      keep.sources = [...new Set([...keep.sources, ...drop.sources])];
      by.set(p.mint, keep);
    }
    return [...by.values()];
  }

  /* Signals for one pool. `prev` is the agent's own memory of this mint
     from earlier patrols (or null). Points are deliberately boring and
     published in the README — a judge can recompute any score by hand. */
  function signalsFor(p, prev, now) {
    const s = [], add = (id, kind, label, points, evidence) => s.push({ id, kind, label, points: Math.round(points), evidence });
    const c = p.change, v = p.volume;
    if (c.h1 != null && Math.abs(c.h1) >= 12)
      add("shock-1h", "price", c.h1 < 0 ? "Sharp 1-hour drop" : "Sharp 1-hour jump",
        clamp(8 + Math.abs(c.h1) * 0.35, 12, 22), `price ${pct(c.h1)} in 1h, now ${usd(p.price)}`);
    if (c.h6 != null && Math.abs(c.h6) >= 30)
      add("shock-6h", "price", c.h6 < 0 ? "6-hour slide" : "6-hour run",
        clamp(6 + Math.abs(c.h6) * 0.15, 10, 18), `price ${pct(c.h6)} in 6h`);
    if (c.h24 != null && Math.abs(c.h24) >= 100)
      add("shock-24h", "price", "Extreme 24-hour move",
        Math.abs(c.h24) >= 1000 ? 14 : Math.abs(c.h24) >= 300 ? 12 : 8, `price ${pct(c.h24)} in 24h`);
    if (v.h1 != null && p.reserve > 0 && v.h1 / p.reserve >= 0.25)
      add("volume-1h", "volume", "An hour of volume rivals the pool",
        clamp(8 + (v.h1 / p.reserve) * 10, 10, 20),
        `${usd(v.h1)} traded in 1h against ${usd(p.reserve)} reserve (${(v.h1 / p.reserve).toFixed(2)}x)`);
    if (v.h24 != null && p.reserve > 0 && v.h24 / p.reserve >= 3)
      add("turnover-24h", "volume", "Pool turned over many times today",
        clamp(6 + (v.h24 / p.reserve) * 0.8, 8, 16),
        `${usd(v.h24)} in 24h = ${(v.h24 / p.reserve).toFixed(1)}x the ${usd(p.reserve)} reserve`);
    const t = p.tx.h1, total = t.buys + t.sells;
    if (total >= 40 && Math.max(t.buys, t.sells) / total >= 0.64)
      add("flow", "flow", t.sells > t.buys ? "Sellers dominate the hour" : "Buyers dominate the hour", 10,
        `${t.buys} buys vs ${t.sells} sells in 1h (${Math.round(Math.max(t.buys, t.sells) / total * 100)}% one way)`);
    if (t.traders >= 200)
      add("crowd", "flow", "Crowd arrived", 6, `${t.traders.toLocaleString("en-US")} unique traders in 1h`);
    if (p.createdAt) {
      const ageH = (now - Date.parse(p.createdAt)) / 36e5;
      if (ageH >= 0 && ageH <= 24 && p.reserve >= 25000)
        add("new-pool", "new", "Brand-new pool with real money in it", ageH <= 6 ? 16 : 12,
          `pool is ${ageH < 1 ? Math.round(ageH * 60) + " minutes" : ageH.toFixed(1) + " hours"} old with ${usd(p.reserve)} reserve`);
    }
    if (prev && prev.reserve > 0) {
      const d = (p.reserve - prev.reserve) / prev.reserve * 100;
      if (d <= -12)
        add("reserve-drain", "liquidity", "Liquidity draining since last patrol",
          clamp(12 + Math.abs(d) * 0.3, 16, 26),
          `reserve ${usd(prev.reserve)} -> ${usd(p.reserve)} (${pct(d)}) in the agent's own memory`);
      else if (d >= 30)
        add("reserve-surge", "liquidity", "Liquidity surging since last patrol", 10,
          `reserve ${usd(prev.reserve)} -> ${usd(p.reserve)} (${pct(d)}) in the agent's own memory`);
    }
    if (prev && prev.price > 0 && p.price > 0) {
      const d = (p.price - prev.price) / prev.price * 100;
      if (Math.abs(d) >= 10)
        add("since-last", "price", "Moved hard since last patrol",
          clamp(8 + Math.abs(d) * 0.3, 11, 20), `${pct(d)} since the agent last saw it (${usd(prev.price)} -> ${usd(p.price)})`);
    }
    return s;
  }

  function scoreOf(p, signals) {
    if (!signals.length) return 0;
    let score = signals.reduce((n, x) => n + x.points, 0);
    if (p.reserve >= 500000) score += 10;       // deep pools: the move is credible
    else if (p.reserve >= 100000) score += 6;
    return clamp(Math.round(score), 0, 100);
  }

  /* One patrol. state = { pools: {mint: {price,reserve,seenAt,symbol}},
     alerts: {mint: {at,score}} }. Returns the run record + next state.
     The agent escalates, suppresses with a stated reason, or stays quiet —
     it never silently drops an incident. */
  function patrol(pools, state, policy, now) {
    policy = { ...DEFAULT_POLICY, ...(policy || {}) };
    state = state || { pools: {}, alerts: {} };
    const incidents = [];
    let quiet = 0;
    for (const p of pools) {
      const signals = signalsFor(p, state.pools[p.mint] || null, now);
      if (!signals.length) { quiet++; continue; }
      const score = scoreOf(p, signals);
      incidents.push({
        mint: p.mint, symbol: p.symbol, name: p.name, pool: p.pool, poolName: p.poolName,
        dex: p.dex, createdAt: p.createdAt, price: p.price, fdv: p.fdv, reserve: p.reserve,
        change: p.change, volume: p.volume, tx: p.tx, sources: p.sources,
        score, credibility: p.reserve >= 500000 ? 10 : p.reserve >= 100000 ? 6 : 0,
        signals: signals.sort((a, b) => b.points - a.points),
        headline: signals[0].label,
      });
    }
    incidents.sort((a, b) => b.score - a.score);
    const escalated = [], suppressed = [];
    for (const inc of incidents) {
      const last = state.alerts[inc.mint];
      const cooling = last && now - Date.parse(last.at) < policy.cooldownHours * 36e5;
      if (inc.reserve < policy.minReserveUsd)
        suppressed.push({ ...inc, decision: "suppressed", reason: `reserve ${usd(inc.reserve)} is under the ${usd(policy.minReserveUsd)} floor — too thin to trust` });
      else if (inc.score < policy.wakeScore)
        suppressed.push({ ...inc, decision: "suppressed", reason: `score ${inc.score} is under the wake threshold of ${policy.wakeScore}` });
      else if (cooling && inc.score < last.score + policy.escalationJump)
        suppressed.push({ ...inc, decision: "suppressed", reason: `already alerted at ${last.at} (score ${last.score}); ${inc.score} is not ${policy.escalationJump}+ points worse, so the ${policy.cooldownHours}h cooldown holds` });
      else if (escalated.length >= policy.maxAlerts)
        suppressed.push({ ...inc, decision: "suppressed", reason: `real, but the ${policy.maxAlerts}-alert cap for one patrol was already full of worse incidents` });
      else
        escalated.push({ ...inc, decision: "escalated", reason: cooling ? `broke its cooldown: score jumped from ${last.score} to ${inc.score}` : `score ${inc.score} cleared the wake threshold of ${policy.wakeScore}` });
    }
    const next = { pools: { ...state.pools }, alerts: { ...state.alerts } };
    for (const p of pools) next.pools[p.mint] = { price: p.price, reserve: p.reserve, symbol: p.symbol, seenAt: new Date(now).toISOString() };
    for (const inc of escalated) next.alerts[inc.mint] = { at: new Date(now).toISOString(), score: inc.score };
    // Memory hygiene: forget pools unseen for 14 days.
    for (const [mint, m] of Object.entries(next.pools))
      if (now - Date.parse(m.seenAt) > 14 * 864e5) { delete next.pools[mint]; delete next.alerts[mint]; }
    return { policy, scanned: pools.length, quiet, escalated, suppressed, nextState: next };
  }

  return { DEFAULT_POLICY, normalizePool, includedMap, dedupePools, signalsFor, scoreOf, patrol, usd, pct };
});
