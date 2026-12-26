<div align="center">

# Valhalla

### A market workspace for charts, quotes, and company research.

**Prototype Working App** · React · TypeScript · Vite · Rust · Axum

Valhalla brings market discovery, charting, screeners, company research, macroeconomic series, and financial news together in one dark, responsive workspace.

</div>

---

## What’s inside

| Workspace | What you can do |
| --- | --- |
| **Supercharts** | Explore live quotes and historical price charts, switch symbols from the watchlist, and use chart ranges and tools. |
| **Screeners** | Browse market tables, apply filters and presets, and open instrument profiles. Unsupported data fields are shown as unavailable. |
| **Instrument profiles** | View quotes, charts, key stats, SEC financial facts and filings, plus recent company headlines. |
| **Markets** | Explore stocks, indices, crypto, futures, forex, bonds, and ETFs. |
| **News** | Browse Finnhub general, forex, crypto, and merger headlines with source links and summaries. News cards use a clean text-first layout. |
| **Calendar and macro data** | Browse filing-based earnings information and search DBnomics for historical economic series. |

## Live data connections

| Provider | Data used in Valhalla | Integration notes |
| --- | --- | --- |
| **Yahoo Finance** | Quotes, symbol search, and historical price candles | Requests are served through the Rust backend, with a Vite proxy for Yahoo symbol search during development. Yahoo endpoints are unofficial, and their availability and coverage can vary. |
| **SEC EDGAR** | Company submissions, filing history, and standardized XBRL company facts | Backend requests use a declared SEC `User-Agent`. Company facts and filing availability vary by issuer. |
| **DBnomics** | Searchable macroeconomic series and historical observations | DBnomics aggregates data from statistical agencies. Each underlying series can have its own terms. This is historical series data, not a live event calendar with consensus forecasts. |
| **Finnhub** | General, forex, crypto, merger, and company news | The API key stays in backend environment configuration and is sent only by the Rust service. Availability depends on the Finnhub account and provider limits. |

Valhalla displays live values where a connected provider covers the field. Where it does not, the interface shows unavailable data instead of filling in plausible-looking sample values. Some product catalog and community views remain prototype content.

## Run locally

### Requirements

- Node.js and npm
- Rust stable with Cargo
- A C/C++ toolchain for the Rust target

For Windows GNU builds, install MinGW-w64 with `gcc`, `ar`, `as`, and `dlltool`. The backend launcher detects a workspace toolchain at `.local-tools/mingw64/bin` or uses tools on `PATH`. `.local-tools` is ignored by Git. Windows MSVC builds can use Visual Studio C++ Build Tools and the Windows SDK.

### Install and start

```bash
git clone https://github.com/Dattebayoolo/Valhalla.git
cd Valhalla
npm install
npm run dev
```

The combined development command starts Vite on port `5173` and the Rust backend on port `3001`. Run it once to start both services.

To run them in separate terminals:

```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

## Configure data providers

Create `.env.local` in the project root. The development backend launcher loads this file automatically. Restart the backend after changing these settings.

```dotenv
# Required for SEC EDGAR requests; use an app name and a contact email you control.
SEC_USER_AGENT="Valhalla your-contact@example.com"

# Required for Finnhub news.
FINNHUB_API_KEY="your-finnhub-api-key"

# Optional: set only if outbound DBnomics requests need an HTTP proxy.
# DBNOMICS_HTTP_PROXY="http://127.0.0.1:7890"
```

`.env.local` is ignored by Git. Never commit API keys or personal contact configuration. DBnomics defaults to `https://api.db.nomics.world/v22`; `DBNOMICS_BASE_URL` can point to a compatible endpoint. TLS verification stays enabled.

## Backend API

The Rust/Axum backend is the provider boundary for market data, SEC, DBnomics, and Finnhub.

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Backend health and version |
| `GET /api/market/chart/{symbol}?range=1mo&interval=1d` | Historical market candles |
| `GET /api/market/quotes?symbols=AAPL,MSFT` | Batch market quotes |
| `GET /api/market/search?q=AAPL` | Instrument search |
| `GET /api/sec/company/{symbol}` | SEC filer details, filing history, and available company facts |
| `GET /api/dbnomics/search?q=United%20States%20CPI` | Search macroeconomic series |
| `GET /api/dbnomics/series/{provider}/{dataset}/{series}` | Fetch observations for one DBnomics series |
| `GET /api/news?category=general` | Finnhub general, forex, crypto, or merger news |
| `GET /api/news/company/{symbol}?from=2026-01-01&to=2026-01-07` | Recent Finnhub company news |

Finnhub supports `general`, `forex`, `crypto`, and `merger` categories. Its token is sent as a request header by Rust and is not included in browser requests.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the frontend and Rust backend together |
| `npm run dev:frontend` | Starts Vite only |
| `npm run dev:backend` | Starts the Rust backend only |
| `npm run build` | Type-checks and builds the frontend |
| `npm run build:backend` | Builds the Rust backend in release mode |
| `npm run start:backend` | Runs the release backend |
| `npm run preview` | Serves the built frontend locally |

Keep the backend running when using `npm run preview`, so proxied `/api` requests have a destination.

## Project layout

```text
src/
  components/       Shared navigation, charts, and UI components
  pages/            Product, market, chart, calendar, and profile pages
  services/         Frontend provider clients
backend/
  src/              Axum server and Yahoo, SEC, DBnomics, Finnhub adapters
scripts/            Development and Rust toolchain launchers
public/             Static assets, including the favicon
```

## Data and prototype notes

- Yahoo Finance endpoints are unofficial and may be delayed, rate-limited, or unavailable. Review provider terms and licensing before deployment or redistribution.
- SEC company facts are standardized filing data; not every company reports every metric.
- DBnomics supplies historical observations and does not replace a live economic-event calendar.
- Finnhub news depends on backend configuration and the account’s access limits.
- Valhalla is an active prototype. Data coverage and product behavior continue to evolve.
