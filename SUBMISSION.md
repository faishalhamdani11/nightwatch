# PAKET SUBMIT SUPERTEAM — NightWatch (Long Tail: AI Agents)

Listing: https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data
Deadline terverifikasi 12 Des 2026: 15 Des 2026 23:59 UTC = 16 Des 2026 06:59 WIB (Builder Kit resmi). Batas aman internal: 15 Des 2026 malam WIB.
Field URL di form track sebelumnya sudah ada prefix https:// — cek lagi label/prefix form AI Agents saat submit, tempel tanpa prefix bila sama.
STATUS: lokal siap publish. Repo/Pages/video BELUM live; URL di bawah target, verifikasi sebelum submit.

## Link to Your Submission (live app)
faishalhamdani11.github.io/nightwatch/

## Tweet Link (opsional)
(kosongkan, kecuali Faishal post sendiri)

## Public GitHub repository
github.com/faishalhamdani11/nightwatch

## Demo video
(BELUM ADA — isi setelah video <=3 menit terupload publik)

## Project name and one-line pitch
NightWatch — an autonomous monitoring agent for Solana's long tail that patrols live CoinGecko on-chain data on a schedule, remembers every pool it has seen, and decides what is worth waking you for, suppressing the rest with stated reasons.

## What role does CoinGecko API play in your project? (maks 1000 karakter)
CoinGecko on-chain data is the agent's only sense organ; there is no other source and no static dataset. Scheduled patrols read Solana trending and new pools — price, reserve, FDV, 1h/6h/24h change, volume, buys/sells, unique traders, pool age and DEX — plus token top-pools for a watchlist mint and /simple/price for the SOL reference. Every signal, score and sentence in the brief traces to those fields, and the agent's memory of earlier patrols turns them into liquidity-drain and since-last-patrol detection. CoinGecko gates on-chain endpoints behind a key (keyless = HTTP 401, verified), so keyless runs read the same data via GeckoTerminal, CoinGecko's onchain product; a user-supplied Demo/Analyst key switches every call to the CoinGecko API. Attribution is shown with the data. Rate limits are errors, never fake patrols.

## How does your project use Solana?
NightWatch is Solana-only and built for Solana's specific failure mode: millions of thin, violent long-tail pools on PumpSwap, Raydium, Orca, Meteora and more, where a $231 pool can print a four-digit percentage and mean nothing. It watches Solana mints, pools, reserves, trader flow and pool age, links every incident to its pool and mint, and treats thin-pool theatre as something to suppress, not amplify. No wallet is needed, because the agent's job ends at a decision and a report — the listing says monitoring agents do not have to trade, and this one never does.

## Team members' X handles
@Anakpapah27

## Any feedback on building with CoinGecko API?
The on-chain pool record is unusually complete for an agent: reserves, multi-window change and volume, buys/sells, unique traders and pool age in one call made a grounded monitoring agent possible with no other data source. One friction, same as my other tracks: onchain endpoints return HTTP 401 keyless, so a public scheduled agent needs the GeckoTerminal fallback or a secret key. A small keyless onchain quota would make autonomous hackathon agents much easier to share and verify.

## Anything Else?
Most alert bots are judged by what they shout. NightWatch is built around what it refuses to shout about. It is a real scheduled agent, not a dashboard with an agent costume: a GitHub Actions workflow patrols twice an hour, a zero-dependency Node agent perceives live CoinGecko on-chain data, compares it with its own committed memory, scores incidents with published rules, applies a reserve floor, wake threshold, per-mint cooldowns and a hard alert cap, then writes a timestamped journal and Markdown brief back to the repo. On its first real patrol, 12 Dec 2026 06:58 UTC, it scanned 58 Solana pools, escalated 3, suppressed 34 with reasons and left 21 quiet; BEAT scored 100/100 (+84.7% in an hour, $2.42M traded against a $66,928 reserve), while a 70-point incident was suppressed because its $7,617 reserve was too thin to trust. A second patrol against its own memory escalated nothing — all three were inside their cooldowns. The dashboard runs the identical engine file for a live patrol under your own policy. No LLM pretending to reason, no trades, no wallet, no fabricated numbers. Completely separate project from my Consumer Apps, Analytics and Trading entries.

## Checklist sebelum submit
- [ ] Repo publik + GitHub Pages aktif; workflow NightWatch diizinkan jalan (Actions + contents write) dan minimal satu run terjadwal/dispatch terverifikasi di repo
- [ ] Live URL memuat jurnal nyata; live patrol browser diuji di URL publik
- [ ] Video demo <=3 menit terupload, link dimasukkan di atas
- [ ] Angka 12 Des di "Anything Else" tetap bertanggal; sebut run terjadwal terbaru bila sudah ada
- [ ] Cek label/prefix form AI Agents persis saat submit
