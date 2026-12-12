# NightWatch — catatan kerja (12 Des 2026)

## Listing terverifikasi read-only 12 Des 2026 ~13:57 WIB
- Long Tail: AI Agents with Coingecko Data. Tunai 1–3: $3,000/$2,000/$1,250 USDC + Lite 1 tahun; 4–5 Analyst 1 tahun, bukan tunai.
- Deadline 15 Des 2026 23:59 UTC = 16 Des 06:59 WIB (Builder Kit resmi faint-thicket-5vqq.here.now/start); build window 1–15 Des, hasil 22 Des. Batas aman internal 15 Des malam WIB.
- Worldwide; daftar negara terlarang CoinGecko dibuka dan Indonesia tidak ada di dalamnya. Satu proyek satu track; beda proyek boleh track lain. CoinGecko data wajib inti; wajib Solana (data onchain cukup).
- FAQ resmi: agen tidak harus trading; research/monitoring/reporting diterima. Lens juri: bertindak andal sendiri + jawaban grounded.
- Deliverable: live app/demo, repo publik, video <=3 menit, README + .env.example + How CoinGecko/Solana is used + 2–4 screenshot, atribusi.
- Jumlah submission dan label form tidak tampil di fetch read-only hari ini — jangan karang; cek saat submit login. Terakhir diketahui 510 pada 11 Des dari cek sebelumnya, bukan angka 12 Des.
- Board Superteam ter-render JS dan fetch-nya kosong; pencarian web 12 Des tidak menemukan kandidat baru yang jelas lebih baik. Yang muncul: Raenest (akun+referral+bukti produk, tutup 13 Des), Aqevu thread X/IG kecil, Corium/Vietnam/Transit yang sudah diketahui, Solami lama (Sep, butuh API key mereka), autonomous capital agent $500 (modal). AI Agents tetap terdepan.

## Bukti run nyata
- Endpoint diuji dulu: GeckoTerminal trending/new 200, CoinGecko onchain keyless 401, simple/price 200.
- Patrol pertama 2026-12-12T06:58:55Z: 58 pool unik (60 record), 3 escalated (BEAT 100, TA 94, CALYPSO 74), 34 suppressed, 21 quiet, SOL $57.87.
- QA patrol kedua di salinan state /tmp (07:00 UTC, tidak menimpa jurnal): 55 pool, 0 escalated — BEAT/TA/CALYPSO semua cooldown; membuktikan memori+dedupe.
- engine.test.mjs lolos: skor manual 44, floor tipis, drain memori, cooldown, cap 5, penulisan memori.
- Screenshot desktop 1440 + mobile 390 diperiksa visual; CORS GeckoTerminal `*`.

## Self-review ala juri
- Usefulness: duty officer dengan restraint, bukan alert spam. Data CoinGecko: satu-satunya sumber, semua sinyal dari field pool. Execution: agen Node nol dependensi + workflow + jurnal + dashboard engine yang sama. Solana: mint/pool/reserve/flow. Demo: cerita 58→3→0.
- Risiko jujur: belum ada run terjadwal GitHub sampai repo publish + Actions aktif; run pertama manual dan dilabeli "latest agent patrol", bukan scheduled. Main agent wajib verifikasi workflow jalan setelah publish sebelum klaim scheduled di video. Track ramai; tidak ada LLM — diposisikan sebagai kejujuran, bisa dinilai kurang "AI" oleh sebagian juri, tetapi FAQ/lens listing menekankan otonomi+grounded.

## Sisa
Publish repo `nightwatch` (termasuk .github/workflows, data, reports, screenshots), aktifkan Pages + Actions write, dispatch satu run dan verifikasi commit jurnal, uji live patrol publik, video Sebastian, submit sebelum 15 Des malam WIB.
