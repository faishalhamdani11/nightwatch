# NightWatch patrol — 2026-12-17T18:26:21.553Z

Scanned **57** Solana pools (60 records before de-duplication). **5** worth waking you for, **41** suppressed with reasons, **11** quiet. SOL $58.12 (+9.4% 24h).

Data by CoinGecko API, read via GeckoTerminal (CoinGecko on-chain, keyless). Monitoring only — not financial advice, no trades, no wallet.

## BROK — Liquidity draining since last patrol (score 100/100)

BROK / AgenC on pumpswap · price $0.000725 · reserve $101,220 · mint `AhEQuwVHmBufqe9kNpsPah7qUEdAx4kETLD4R4R9pump`

- **Liquidity draining since last patrol** (+17): reserve $123,317 -> $101,220 (-17.9%) in the agent's own memory
- **Moved hard since last patrol** (+17): -29.3% since the agent last saw it ($0.00102 -> $0.000725)
- **Pool turned over many times today** (+16): $1.22M in 24h = 12.1x the $101,220 reserve
- **An hour of volume rivals the pool** (+15): $74,938 traded in 1h against $101,220 reserve (0.74x)
- **Sharp 1-hour jump** (+13): price +13.1% in 1h, now $0.000725
- **Sellers dominate the hour** (+10): 226 buys vs 866 sells in 1h (79% one way)
- **Crowd arrived** (+6): 397 unique traders in 1h

Decision: score 100 cleared the wake threshold of 55.

## BEANIE — Moved hard since last patrol (score 89/100)

BEANIE / WBTC on pumpswap · price $0.0000673 · reserve $24,293 · mint `jHT5o1s9yMBgjfeGEUAsVxfmLDN6YBKtTL5eMJCpump`

- **Moved hard since last patrol** (+18): -32.4% since the agent last saw it ($0.0000995 -> $0.0000673)
- **Liquidity draining since last patrol** (+17): reserve $29,646 -> $24,293 (-18.1%) in the agent's own memory
- **Pool turned over many times today** (+16): $1.77M in 24h = 72.7x the $24,293 reserve
- **Sharp 1-hour drop** (+15): price -20.7% in 1h, now $0.0000673
- **An hour of volume rivals the pool** (+12): $9,205 traded in 1h against $24,293 reserve (0.38x)
- **6-hour slide** (+11): price -35.8% in 6h

Decision: broke its cooldown: score jumped from 64 to 89.

## PINO — An hour of volume rivals the pool (score 78/100)

PINO / SOL on pumpswap · price $0.00410 · reserve $157,620 · mint `6d9fD5SxvN4DAG4SHQD8pebm8TM6XeSbYezPDjdapump`

- **An hour of volume rivals the pool** (+20): $512,318 traded in 1h against $157,620 reserve (3.25x)
- **Pool turned over many times today** (+14): $1.61M in 24h = 10.2x the $157,620 reserve
- **Moved hard since last patrol** (+14): +20.4% since the agent last saw it ($0.00341 -> $0.00410)
- **Buyers dominate the hour** (+10): 7971 buys vs 3203 sells in 1h (71% one way)
- **Extreme 24-hour move** (+8): price +136.9% in 24h
- **Crowd arrived** (+6): 3,421 unique traders in 1h

Decision: score 78 cleared the wake threshold of 55.

## QUOTA — An hour of volume rivals the pool (score 75/100)

QUOTA / SOL on pumpswap · price $0.000336 · reserve $40,200 · mint `BCP7KBtun1QbJXRsqxqfAZHChtyFM85WCZdijoZ1pump`

- **An hour of volume rivals the pool** (+20): $50,744 traded in 1h against $40,200 reserve (1.26x)
- **Sharp 1-hour jump** (+19): price +31.8% in 1h, now $0.000336
- **Pool turned over many times today** (+16): $1.68M in 24h = 41.7x the $40,200 reserve
- **Moved hard since last patrol** (+14): +20.8% since the agent last saw it ($0.000278 -> $0.000336)
- **Crowd arrived** (+6): 379 unique traders in 1h

Decision: score 75 cleared the wake threshold of 55.

## LAURA — Moved hard since last patrol (score 70/100)

LAURA / WBTC on pumpswap · price $0.00139 · reserve $118,737 · mint `CEiGQGYpAtgP6X6RSusNg17UBEAYgWBnzsNegLyTETCH`

- **Moved hard since last patrol** (+20): +57.7% since the agent last saw it ($0.000884 -> $0.00139)
- **6-hour run** (+14): price +52.5% in 6h
- **Sharp 1-hour jump** (+13): price +15.1% in 1h, now $0.00139
- **Pool turned over many times today** (+9): $477,446 in 24h = 4.0x the $118,737 reserve
- **Extreme 24-hour move** (+8): price +115.1% in 24h

Decision: score 70 cleared the wake threshold of 55.

## Suppressed, and why

| Token | Score | Headline | Why it stayed quiet |
|---|---:|---|---|
| Blanda | 88 | Pool turned over many times today | already alerted at 2026-12-17T13:01:43.138Z (score 89); 88 is not 15+ points worse, so the 6h cooldown holds |
| Matrioshka | 79 | Liquidity draining since last patrol | already alerted at 2026-12-17T13:01:43.138Z (score 100); 79 is not 15+ points worse, so the 6h cooldown holds |
| NULL403 | 78 | Sharp 1-hour jump | reserve $2,485 is under the $10,000 floor — too thin to trust |
| REMOVECHARITY | 66 | Sharp 1-hour jump | reserve $2,779 is under the $10,000 floor — too thin to trust |
| BROK | 61 | Moved hard since last patrol | real, but the 5-alert cap for one patrol was already full of worse incidents |
| fluffy | 60 | Sharp 1-hour drop | reserve $217 is under the $10,000 floor — too thin to trust |
| Binu | 57 | 6-hour slide | reserve $3,998 is under the $10,000 floor — too thin to trust |
| Fox | 57 | Sharp 1-hour drop | reserve $658 is under the $10,000 floor — too thin to trust |
| TWO | 55 | An hour of volume rivals the pool | real, but the 5-alert cap for one patrol was already full of worse incidents |
| ETCHY | 54 | Moved hard since last patrol | score 54 is under the wake threshold of 55 |
| AgenC | 52 | Pool turned over many times today | score 52 is under the wake threshold of 55 |
| BN | 51 | Sharp 1-hour drop | reserve $470 is under the $10,000 floor — too thin to trust |
| UI | 50 | Sharp 1-hour jump | reserve $3,126 is under the $10,000 floor — too thin to trust |
| NOAH | 48 | Pool turned over many times today | score 48 is under the wake threshold of 55 |
| GR | 48 | Sharp 1-hour jump | reserve $2,670 is under the $10,000 floor — too thin to trust |
| bun | 45 | An hour of volume rivals the pool | score 45 is under the wake threshold of 55 |
| TA | 40 | Pool turned over many times today | score 40 is under the wake threshold of 55 |
| DMR | 39 | Pool turned over many times today | score 39 is under the wake threshold of 55 |
| OWL | 39 | Sharp 1-hour drop | reserve $358 is under the $10,000 floor — too thin to trust |
| Ladyt | 38 | Sharp 1-hour drop | reserve $391 is under the $10,000 floor — too thin to trust |
| DMM | 38 | Sharp 1-hour jump | score 38 is under the wake threshold of 55 |
| bruhzz | 38 | Sharp 1-hour drop | reserve $1,003 is under the $10,000 floor — too thin to trust |
| USMS | 35 | Sharp 1-hour drop | reserve $730 is under the $10,000 floor — too thin to trust |
| Achi | 28 | Pool turned over many times today | score 28 is under the wake threshold of 55 |
| ALPHA | 28 | Pool turned over many times today | reserve $8,776 is under the $10,000 floor — too thin to trust |
| ULTIMA | 28 | Pool turned over many times today | score 28 is under the wake threshold of 55 |
| SI | 28 | Moved hard since last patrol | score 28 is under the wake threshold of 55 |
| Fartcoin | 25 | Moved hard since last patrol | score 25 is under the wake threshold of 55 |
| DMM | 25 | An hour of volume rivals the pool | score 25 is under the wake threshold of 55 |
| EPIK | 23 | Pool turned over many times today | score 23 is under the wake threshold of 55 |
| JIMMY | 22 | Pool turned over many times today | score 22 is under the wake threshold of 55 |
| USELESS | 22 | Moved hard since last patrol | score 22 is under the wake threshold of 55 |
| jellyjelly | 21 | Moved hard since last patrol | score 21 is under the wake threshold of 55 |
| CLAUDIA | 21 | Moved hard since last patrol | score 21 is under the wake threshold of 55 |
| Pnut | 20 | Sellers dominate the hour | score 20 is under the wake threshold of 55 |
| TETSUO | 20 | Moved hard since last patrol | score 20 is under the wake threshold of 55 |
| Punch | 19 | Moved hard since last patrol | score 19 is under the wake threshold of 55 |
| JOB | 18 | Pool turned over many times today | score 18 is under the wake threshold of 55 |
| TRUMP | 16 | Crowd arrived | score 16 is under the wake threshold of 55 |
| XingXing | 16 | Pool turned over many times today | reserve $1,642 is under the $10,000 floor — too thin to trust |
| DRKT | 11 | Pool turned over many times today | score 11 is under the wake threshold of 55 |
