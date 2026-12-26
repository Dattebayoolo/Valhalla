<div align="center">

# Valhalla

### A market workspace for charts, quotes, and company research.

An evolving trading and market research prototype, built around a fast React interface and a Rust data service.

**React · TypeScript · Vite · Rust · Axum**

</div>

---

## Explore

- **Supercharts** — interactive instrument charts, live quote context, and a watchlist that switches instruments in place.
- **Stock screener** — sortable market tables, preset screens, filters, and instrument links.
- **Instrument profiles** — quote overview, historical chart, SEC company facts, and links to SEC filings.
- **Markets** — dedicated views for stocks, indices, crypto, futures, forex, bonds, and ETFs.
- **Calendar and product pages** — a shared dark interface across the market calendar, community, broker, and other product areas.

## Data

Valhalla connects to two public data sources:

| Source | Used for | Notes |
| --- | --- | --- |
| Yahoo Finance | Quotes, historical OHLCV chart data, and symbol search | The endpoints are unofficial. Availability, timing, and coverage can vary. |
| SEC EDGAR | Company filing history and standardized XBRL facts | Filer coverage and standardized facts vary by company. Form 4 and 8-K rows link to SEC documents; transaction details are not parsed. |

Chart and quote requests, along with SEC requests, go through the Rust backend. Instrument search first uses Yahoo's live symbol-search endpoint through the Vite proxy, then falls back to the Rust search and chart routes. The SEC client sends a declared `User-Agent`, caches responses, and spaces requests to stay below the SEC's published rate limit. Some product areas are still evolving and may not yet be connected to a live feed.

## Get started

### Requirements

- Node.js and npm
- Rust stable with Cargo
- A C/C++ toolchain for the Rust target

On Windows using the GNU toolchain, install MinGW-w64 with `gcc`, `ar`, `as`, and `dlltool`. The backend launcher detects a workspace toolchain at `.local-tools/mingw64/bin` or uses the tools on `PATH`. The `.local-tools` directory is ignored by Git. Windows MSVC builds can use Visual Studio C++ Build Tools and the Windows SDK.

### Install and run

```bash
git clone https://github.com/Dattebayoolo/Valhalla.git
cd Valhalla
npm install
npm run dev
```

`npm run dev` starts Vite and the Rust backend together. By default, Vite uses port `5173` and the backend uses port `3001`. Use this command once for the combined development setup; it owns both services.

To run the services in separate terminals instead:

```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

### Configure SEC EDGAR

The SEC requires a descriptive `User-Agent` containing an app name and contact email. Create a `.env.local` file in the project root:

```dotenv
SEC_USER_AGENT="Valhalla your-contact@example.com"
```

Replace the example with a contact address you control, then restart the backend. The development launcher reads `.env.local` automatically. This file is ignored by Git, so your local contact value is not included in commits.

### Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the frontend and Rust backend together |
| `npm run dev:frontend` | Starts Vite only |
| `npm run dev:backend` | Starts the Rust backend only |
| `npm run build` | Type-checks and builds the frontend |
| `npm run build:backend` | Builds the Rust backend in release mode |
| `npm run start:backend` | Runs the release backend |
| `npm run preview` | Serves the built frontend locally |

For `npm run preview`, keep the backend running so proxied `/api` requests have a destination.

## API routes

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Backend health and version |
| `GET /api/market/chart/{symbol}?range=1mo&interval=1d` | Historical market candles |
| `GET /api/market/quotes?symbols=AAPL,MSFT` | Batch quotes |
| `GET /api/market/search?q=AAPL` | Instrument search |
| `GET /api/sec/company/{symbol}` | SEC filer identity, recent filings, and available company facts |

The SEC response includes recent 10-K, 10-Q, 8-K, and Form 4 filings when available. Its company-facts view maps common US-GAAP metrics and preserves the reported filing period and form.

## Project layout

```text
src/
  components/       Shared navigation, footer, and UI components
  pages/            Product, market, chart, calendar, and profile pages
  services/         Frontend API clients
backend/
  src/              Axum server, Yahoo adapter, and SEC EDGAR service
scripts/            Development and Rust toolchain launchers
public/             Static assets, including the favicon
```

## Notes

- Yahoo Finance data is provided by unofficial endpoints and may be delayed, rate-limited, or unavailable. Review the provider's terms and data licensing before deploying or redistributing market data.
- SEC company facts are standardized filing data, not a guarantee that every company reports every metric.
- This repository is an active prototype. Product behavior and data coverage are still being expanded.
