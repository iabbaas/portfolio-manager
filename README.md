# مدیریت دارایی (Asset Portfolio PWA)

A small, standalone, installable Persian (RTL) asset-portfolio web app: live gold, coin, fiat and crypto prices, a converter, a gold/coin bubble calculator, daily value history, and JSON backup export/import.

Built as a static PWA — it runs entirely in the browser and can be installed on an iPhone home screen ("Add to Home Screen").

## Features

- **Portfolio tab** — total value in Toman or USD, 24h change, key-rate tickers with 7-day sparklines, holdings list, allocation donut, privacy blur toggle.
- **Live markets tab** — searchable list of gold, coins, fiat and crypto with 7-day sparklines.
- **Converter & tools tab** — instant converter, gold/coin bubble (intrinsic value) calculator, saved daily value history chart, JSON backup export/import, clear all.
- **Debts & loans tab (طلب و بدهی)** — two fully separate views: receivables (طلبکاری‌ها — قرض دادم) and payables (بدهکاری‌ها — قرض گرفتم), per person, in Toman only, with due dates, partial/full repayment history, overdue badges, settlement, rest-of-balance and cumulative-repaid line charts over time, circular repayment rings, and a per-person history page. Lent and borrowed are never netted against each other.

## Data sources (all fetched directly from the browser, public CORS APIs)

- [NerkhAra](https://nerkhara.com/en/api/) — Iran market rates (gold, coins, fiat, USDT).
- [Binance Vision](https://data-api.binance.vision) — real-time crypto prices (24h ticker).
- [CoinGecko](https://www.coingecko.com/en/api) — 7-day hourly sparklines, downsampled to 28 points.

The global gold ounce (XAU) price is validated against PAXG; if missing, stale, or more than 8% away from PAXG, the PAXG USD price is used instead.

## Privacy

- All portfolio data stays on the device in the browser's `localStorage` (keys `asset:<id>`, `snap:<date>`, `darayi:debts:v1`, `pref:currency`, `pref:privacy`).
- The app starts empty; nothing is sent to any server other than the public rate API requests above.
- Backup files are generated and imported locally in the browser.

## Run locally

Any static file server works:

```bash
python3 -m http.server 8080
# open http://localhost:8080/
```

## Deploy

Hosted with GitHub Pages from the `main` branch (repository root).
