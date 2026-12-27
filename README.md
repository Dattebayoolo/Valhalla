<div align="center">
  <h1>VALHALLA</h1>
  <p><strong>See clearly. Move first.</strong><br />A focused workspace for markets, charts, and research.</p>
  <br />
  <br />
  <img alt="React" src="https://img.shields.io/badge/React-UI-61DAFB?style=flat-square&logo=react&logoColor=0B0D12" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-typed-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-dev%20server-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Rust and Axum" src="https://img.shields.io/badge/Rust%20%2F%20Axum-backend-E47B48?style=flat-square&logo=rust&logoColor=white" />
  <img alt="Prototype" src="https://img.shields.io/badge/status-prototype-8B9BB4?style=flat-square" />
  <br />
  <br />
  <a href="#get-started">Get started</a> ·
  <a href="#features">Explore features</a> ·
  <a href="#data-sources">Data sources</a> ·
  <a href="#api-reference">API reference</a>
</div>

---

Valhalla is a dark, responsive market workspace for charting, screening, and company research. A React and TypeScript frontend connects to a Rust and Axum backend, which keeps provider requests and private API credentials out of the browser.

> **Prototype:** Valhalla is under active development. Some community, catalog, and product views use prototype content. Provider-backed data can be delayed, rate-limited, or unavailable.

## Features

| Workspace | Highlights |
| --- | --- |
| **Supercharts** | Interactive chart workspace powered by Vela, with drawing tools, built-in indicators, multi-pane layouts, saved workspaces, and PNG snapshots. |
| **Screeners** | Stock tables with presets and filters, plus routes into instrument profiles and charts. |
| **Instrument profiles** | Separate profile views with live quotes, charts, company facts, filings, and available news. |
| **Markets** | Browse stocks, indices, crypto, futures, forex, bonds, and ETFs. |
| **News** | Finnhub market and company headlines, shown in a text-first layout. |
| **Calendar and macro data** | Earnings information and searchable historical macroeconomic series from DBnomics. |
| **Trading and brokers** | Explore paper-trading information and broker options. Live broker order execution is not connected in this prototype. |

## Architecture

```mermaid
flowchart LR
  UI[React + TypeScript + Vite] --> API[Rust + Axum API]
  API --> Y[Yahoo Finance]
  API --> S[SEC EDGAR]
  API --> F[Finnhub]
  API --> D[DBnomics]
  UI -->|Vite /api proxy| API
```

The Rust service runs at `http://127.0.0.1:3001` by default. Vite serves the frontend at `http://localhost:5173` and proxies `/api` requests to the backend.

## Data sources

| Provider | Used for | Access |
| --- | --- | --- |
| [Yahoo Finance](https://finance.yahoo.com/) | Quotes, symbol search, and historical candles | No API key configured. Yahoo endpoints are unofficial and may change or limit requests. |
| [SEC EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | Filing history and standardized company facts | Configure a contact-bearing `SEC_USER_AGENT` in the backend environment. |
| [DBnomics](https://docs.db.nomics.world/web-api/) | Search and observations for historical macroeconomic series | Public API; outbound HTTPS is required. An HTTP proxy can be configured if needed. |
| [Finnhub](https://finnhub.io/docs/api) | Market and company news | Configure your own `FINNHUB_API_KEY`. Provider coverage depends on the account and plan. |

Valhalla shows provider data where available. Coverage varies by instrument and field; the prototype may still show sample content in some catalog or community sections. DBnomics provides historical series, not a live economic calendar with consensus forecasts.

## Get started

### Requirements

- Node.js and npm
- Stable Rust and Cargo
- A native C/C++ linker toolchain for your Rust target

On Windows, use either Visual Studio C++ Build Tools with the Windows SDK, or the GNU Rust target with MinGW-w64 (`gcc`, `ar`, `as`, and `dlltool`). The backend launcher also detects MinGW at `.local-tools/mingw64/bin`; that local toolchain folder is not part of the repository.

### Install and run

```bash
git clone https://github.com/Dattebayoolo/Valhalla.git
cd Valhalla
npm ci
npm run dev
```

The combined command starts Vite and the Rust backend together. The first backend build downloads Rust crates and may take a little longer.

### Configure providers

Create `.env.local` in the repository root. Use your own contact and Finnhub key; this file is ignored by Git. Restart the backend after changing it.

```dotenv
# Needed for SEC company data. Use an application name and an email you control.
SEC_USER_AGENT="Valhalla your-contact@example.com"

# Needed for Finnhub news.
FINNHUB_API_KEY="your-finnhub-api-key"

# Optional: set if your network requires a proxy for DBnomics.
# DBNOMICS_HTTP_PROXY="http://127.0.0.1:7890"
```

Yahoo and DBnomics do not require credentials in this setup. SEC and Finnhub routes return a configuration error until their respective settings are supplied. The backend does not need secrets to start.

Check the backend at [`http://127.0.0.1:3001/api/health`](http://127.0.0.1:3001/api/health).

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run Vite and the Rust backend together. |
| `npm run dev:frontend` | Run only the Vite frontend. |
| `npm run dev:backend` | Run only the Rust backend. |
| `npm run build` | Type-check and build the frontend. |
| `npm run build:backend` | Build the Rust backend in release mode. |
| `npm run test:backend` | Run Rust backend tests. |
| `npm run start:backend` | Run the release backend. |
| `npm run preview` | Preview the built frontend; keep the backend running for API requests. |

## API reference

| Method and route | Purpose |
| --- | --- |
| `GET /api/health` | Backend health and version. |
| `GET /api/market/chart/{symbol}?range=1mo&interval=1d` | Historical candles. |
| `GET /api/market/quotes?symbols=AAPL,MSFT` | Batch quotes. Requests are limited to 25 symbols. |
| `GET /api/market/search?q=AAPL` | Instrument search. |
| `GET /api/sec/company/{symbol}` | SEC filer details, filings, and available company facts. |
| `GET /api/dbnomics/search?q=United%20States%20CPI` | Search DBnomics series. |
| `GET /api/dbnomics/series/{provider}/{dataset}/{series}` | Fetch series observations. |
| `GET /api/news?category=general` | Finnhub general, forex, crypto, or merger news. |
| `GET /api/news/company/{symbol}?from=2026-01-01&to=2026-01-07` | Company news for a date range. |

## Repository map

```text
src/
  components/       Shared UI, navigation, and chart surface
  pages/            Product, market, chart, calendar, and profile views
  services/         Frontend API clients
backend/
  src/              Axum server and provider integrations
scripts/            Development and Rust toolchain launchers
docs/assets/        README artwork
public/             Static assets and favicon
```

Vela’s chart attribution notice is included in [`NOTICE`](NOTICE). Keep it with redistributions of this project.

## Data and security notes

- Keep `.env.local` and provider credentials private. Do not commit keys or personal SEC contact configuration.
- Yahoo Finance endpoints are unofficial and can be delayed, rate-limited, or changed. Review provider terms before deployment or redistribution.
- SEC facts depend on company filings and may not contain every metric for every issuer.
- Finnhub coverage and rate limits depend on your account.
- DBnomics observations remain subject to the terms of their original statistical sources.
- This repository is a prototype, not a trading or investment recommendation service.
