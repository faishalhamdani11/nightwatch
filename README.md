# NightWatch — the agent that decides what is worth waking you for

The Solana long tail screams all night: thousands of thin pools, most of them noise, a few of them material. **NightWatch is an autonomous monitoring agent whose product is restraint.** On a schedule it patrols live CoinGecko on-chain data, compares what it sees with its own memory, scores every incident with published rules, escalates at most a handful — and suppresses everything else **with a stated reason**. Nothing is silently dropped, and a quiet night is recorded as a quiet night.

Built for the **CoinGecko × Superteam Long Tail hackathon, AI Agents track** (December 2026). The listing says research, monitoring and reporting agents are welcome and the agent does not have to trade. NightWatch never trades, holds no wallet, and needs no capital.

![Latest patrol](screenshots/01-patrol.png)

## A real patrol, 12 Dec 2026 06:58 UTC

The agent's first patrol scanned **58 Solana pools** (60 records before de-duplication): **3 escalated, 34 suppressed with reasons, 21 quiet**. BEAT scored 100/100 — +84.7% in an hour, $2.42M traded in that hour against a $66,928 reserve (36.16x), a pool 1.7 hours old with 5,568 unique traders. Koji scored 70 and was still suppressed: its $7,617 reserve is under the $10,000 floor, too thin to trust.

A second patrol minutes later, against the agent's own memory, escalated **nothing**: BEAT, TA and CALYPSO were all inside their 6-hour cooldowns and none had become 15+ points worse. That is the point. An alert bot would have screamed three more times.

Numbers above are that timestamped run (`data/latest.json`, `reports/latest.md`), not permanent facts. The dashboard always shows the latest journalled patrol.

![Suppressed, and why](screenshots/02-suppressed-policy.png)

## How the agent works

1. **Perceive** — trending and brand-new Solana pools from CoinGecko on-chain data, plus the SOL reference price. De-duplicated by mint; the deepest pool is kept and sources merged.
2. **Remember** — `data/state.json` holds price and reserve for every pool seen and when each mint last alerted. Liquidity drains and "moved since last patrol" only exist because the agent has memory. Pools unseen for 14 days are forgotten.
3. **Score** — transparent points, below. No black box, no LLM pretending to reason.
4. **Decide** — reserve floor → wake threshold → per-mint cooldown (broken only by a 15+ point jump) → hard alert cap. Escalate, suppress with a reason, or stay quiet.
5. **Report** — `data/latest.json`, an append-only `data/journal.json`, a Markdown brief in `reports/latest.md`, and the dashboard. The scheduled run commits all of it back to this repo.

### Published scoring

| Signal | Trigger | Points |
|---|---|---:|
| Sharp 1-hour move | \|1h\| ≥ 12% | 12–22 |
| 6-hour run / slide | \|6h\| ≥ 30% | 10–18 |
| Extreme 24-hour move | \|24h\| ≥ 100% | 8 / 12 / 14 |
| An hour of volume rivals the pool | 1h volume ≥ 0.25x reserve | 10–20 |
| Pool turned over many times | 24h volume ≥ 3x reserve | 8–16 |
| One-way flow | ≥64% buys or sells, ≥40 trades in 1h | 10 |
| Crowd arrived | ≥200 unique traders in 1h | 6 |
| Brand-new pool with real money | ≤24h old, ≥$25k reserve | 12–16 |
| Liquidity draining (memory) | reserve −12% or more since last patrol | 16–26 |
| Liquidity surging (memory) | reserve +30% or more | 10 |
| Moved hard since last patrol (memory) | \|price\| ≥ 10% vs memory | 11–20 |
| Deep-pool credibility | reserve ≥$100k / ≥$500k | +6 / +10 |

Capped at 100. Default policy: wake score 55, minimum reserve $10,000, at most 5 alerts per patrol, 6-hour cooldown. `agent/engine.test.mjs` checks hand-computed scores, the thin-pool floor, cooldowns, the cap and memory writes.

## Run it

```bash
node agent/nightwatch.mjs        # one real patrol; writes data/ + reports/
node agent/engine.test.mjs       # hand-computed decision checks
python3 -m http.server 8000      # dashboard at http://localhost:8000
```

Node 20+, zero dependencies. `.github/workflows/nightwatch.yml` runs the patrol twice an hour and commits the journal and memory back to the repo; GitHub Pages serves the dashboard from the same files. The dashboard can also run a **live patrol in your browser** with your own policy (wake score, reserve floor, alert cap, cooldown, an optional watchlist mint) using the exact `agent/engine.js` file the scheduled agent runs. A browser patrol is labelled as such and does not write the journal.

## How CoinGecko API is used

CoinGecko on-chain data is the agent's only sense organ: `networks/solana/trending_pools` and `new_pools` (price, reserve, FDV, 1h/6h/24h change, volume, buys/sells, unique traders, pool age, DEX), `tokens/{mint}?include=top_pools` for a watchlist mint, and `/simple/price` for the SOL reference. Every signal and every sentence in the brief traces to those fields.

One honest friction: CoinGecko gates on-chain endpoints behind a key (keyless = HTTP 401, verified 12 Dec 2026). Keyless runs therefore read the same data via **GeckoTerminal, CoinGecko's on-chain product**, with the identical schema. Set `COINGECKO_API_KEY` (agent) or paste your own key in the dashboard (localStorage only) and every call switches to the CoinGecko API. See `.env.example`; no real key is in this repo. Rate limits are retried politely and then shown as errors — a patrol is never faked. Data by CoinGecko API, attributed wherever it appears.

## How Solana is used

Solana only, and built for Solana's specific failure mode: millions of thin, violent long-tail pools on PumpSwap, Raydium, Orca, Meteora and more, where a $231 pool can print a four-digit percentage and mean nothing. NightWatch watches Solana mints, pools, reserves and trader flow, links every incident to its pool and mint, and treats thin-pool theatre as something to suppress, not amplify. No wallet is needed because the agent's job ends at a decision and a report.

## Honest limits

- It patrols trending and new pools, not every Solana pool; a watchlist mint can be added to a live patrol.
- Scheduled timing depends on GitHub Actions; runs can be delayed, and the journal timestamps say when a patrol actually happened.
- A high score means "material and credible enough to look at", never "buy". Pool data can lag or be gamed — which is why thin pools are suppressed and evidence is always shown.
- The autonomy is real but bounded: schedule, perception, memory, transparent rules, decisions and reporting. There is no LLM, no server of ours, no trading and no custody.

![Mobile](screenshots/03-mobile.png)

Monitoring only — not financial advice.
