/* Hand-computed checks for the agent's decisions. Run: node agent/engine.test.mjs
   These fixtures are test inputs, clearly labelled — the agent itself only
   ever patrols live API data. */
import { createRequire } from "node:module";
import assert from "node:assert";
const { patrol, signalsFor, scoreOf } = createRequire(import.meta.url)("./engine.js");
const NOW = Date.parse("2026-12-12T07:00:00Z");
const pool = (over = {}) => ({
  mint: "MintA", symbol: "A", name: "A", pool: "PoolA", poolName: "A / SOL", dex: "test",
  createdAt: "2026-01-01T00:00:00Z", price: 1, fdv: 1000000, reserve: 200000,
  change: { h1: 0, h6: 0, h24: 0 }, volume: { h1: 0, h6: 0, h24: 0 },
  tx: { h1: { buys: 0, sells: 0, traders: 0 }, h24: { buys: 0, sells: 0, traders: 0 } },
  sources: ["test"], ...over,
});

// Quiet pool: no signals, no incident.
assert.equal(signalsFor(pool(), null, NOW).length, 0);

// Hand score: h1 -20% -> clamp(8+7,12,22)=15; h1 volume 100k/200k=0.5x ->
// clamp(8+5,10,20)=13; sellers 70/100 -> 10; reserve >=100k credibility +6. Total 44.
const loud = pool({ change: { h1: -20, h6: 0, h24: 0 }, volume: { h1: 100000, h6: 0, h24: 0 },
  tx: { h1: { buys: 30, sells: 70, traders: 50 }, h24: { buys: 0, sells: 0, traders: 0 } } });
assert.equal(scoreOf(loud, signalsFor(loud, null, NOW)), 44);

// Below the wake threshold of 55: suppressed with that exact reason.
let r = patrol([loud], { pools: {}, alerts: {} }, {}, NOW);
assert.equal(r.escalated.length, 0);
assert.match(r.suppressed[0].reason, /under the wake threshold/);

// Thin pool never wakes anyone, however loud.
const thin = pool({ reserve: 500, change: { h1: -90, h6: -90, h24: -90 }, volume: { h1: 50000, h6: 0, h24: 50000 } });
r = patrol([thin], { pools: {}, alerts: {} }, {}, NOW);
assert.equal(r.escalated.length, 0);
assert.match(r.suppressed[0].reason, /too thin/);

// Memory: reserve halved since last patrol is a drain signal.
const drained = signalsFor(pool({ reserve: 100000 }), { price: 1, reserve: 200000 }, NOW);
assert.ok(drained.some((s) => s.id === "reserve-drain"));

// Cooldown: same mint alerted an hour ago at a similar score stays quiet;
// a score 15+ points worse breaks through.
const hot = pool({ change: { h1: 60, h6: 80, h24: 400 }, volume: { h1: 400000, h6: 0, h24: 2000000 },
  tx: { h1: { buys: 300, sells: 100, traders: 500 }, h24: { buys: 0, sells: 0, traders: 0 } } });
const first = patrol([hot], { pools: {}, alerts: {} }, {}, NOW);
assert.equal(first.escalated.length, 1);
const again = patrol([hot], first.nextState, {}, NOW + 36e5);
assert.equal(again.escalated.length, 0);
assert.match(again.suppressed[0].reason, /cooldown/);

// Alert cap: seven hot mints, five alerts, two suppressed by the cap.
const many = Array.from({ length: 7 }, (_, i) => ({ ...hot, mint: "Mint" + i, symbol: "T" + i, pool: "P" + i }));
r = patrol(many, { pools: {}, alerts: {} }, {}, NOW);
assert.equal(r.escalated.length, 5);
assert.equal(r.suppressed.filter((i) => /cap/.test(i.reason)).length, 2);

// Memory is written for every pool seen, alerts only for escalations.
assert.equal(Object.keys(r.nextState.pools).length, 7);
assert.equal(Object.keys(r.nextState.alerts).length, 5);

console.log("NightWatch engine: all hand-computed checks passed");
