<div align="center">
  <img alt="Valhalla" src="src/assets/hero-earth.jpg" width="900">

  # VALHALLA

  **See clearly. Move first.**

  *A focused workspace for markets, charts, and research.*

  [![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
  [![Rust](https://img.shields.io/badge/Rust-Axum-E47B48?style=for-the-badge&logo=rust&logoColor=white)](https://rust-lang.org/)

  [Features](#-features) · [Quick start](#-quick-start) · [Architecture](#-architecture) · [API](#-api-reference)
</div>

> A dark, responsive market workspace for charting, screening, and company research. A React and TypeScript frontend connects to a Rust and Axum backend that keeps private API credentials off the browser.

> **Prototype:** Some catalog and community experiences use sample content. Live provider coverage can be delayed, limited, or unavailable.

## ✨ Features

| Workspace | Highlights |
| --- | --- |
| **Supercharts** | Vela-powered charts, drawing tools, indicators, multi-pane layouts, saved workspaces, and PNG snapshots |
| **Screeners** | Stock tables with presets, filters, and routes into charts and instrument profiles |
| **Instrument profiles** | Live-style quotes, charts, company facts, filings, and related news |
| **Markets** | Stocks, indices, crypto, futures, forex, bonds, and ETFs |
| **News** | Finnhub market and company headlines in a focused text-first layout |
| **Calendar and macro** | Earnings information and searchable DBnomics historical series |

## 🚀 Quick start

### Requirements

- Node.js and npm
- Stable Rust and Cargo
- A native C/C++ linker toolchain

On Windows, use Visual Studio C++ Build Tools or the GNU Rust target with MinGW-w64.

### Install and run

```bash
git clone https://github.com/ahmeddevofficial/Valhalla.git
cd Valhalla
npm ci
npm run dev
```

The combined command starts Vite and the Rust backend together.

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://127.0.0.1:3001](http://127.0.0.1:3001)
- Health check: [http://127.0.0.1:3001/api/health](http://127.0.0.1:3001/api/health)

## 🔐 Provider configuration

Create `.env.local` in the repository root. Restart the backend after changing provider settings.

```dotenv
# Required for SEC company data
SEC_USER_AGENT="Valhalla your-contact@example.com"

# Required for Finnhub news
FINNHUB_API_KEY="your-finnhub-api-key"

# Optional proxy for DBnomics
# DBNOMICS_HTTP_PROXY="http://127.0.0.1:7890"
```

Keep secrets private. Yahoo and DBnomics do not require credentials in this setup.

## 🏗️ Architecture

```mermaid
flowchart LR
  UI[React + TypeScript + Vite] -->|/api proxy| API[Rust + Axum]
  API --> Y[Yahoo Finance]
  API --> S[SEC EDGAR]
  API --> F[Finnhub]
  API --> D[DBnomics]
```

The frontend runs on Vite and proxies `/api` requests to the backend on port `3001`.

## 🔌 Data sources

| Provider | Used for | Access |
| --- | --- | --- |
| [Yahoo Finance](https://finance.yahoo.com/) | Quotes, search, and historical candles | Unofficial public endpoints; no key required |
| [SEC EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | Filing history and company facts | Configure `SEC_USER_AGENT` |
| [DBnomics](https://docs.db.nomics.world/web-api/) | Macro search and observations | Public API |
| [Finnhub](https://finnhub.io/docs/api) | Market and company news | Configure `FINNHUB_API_KEY` |

## 🧰 Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite and the Rust backend |
| `npm run dev:frontend` | Start only Vite |
| `npm run dev:backend` | Start only the Rust backend |
| `npm run build` | Type-check and build the frontend |
| `npm run build:backend` | Build the backend in release mode |
| `npm run test:backend` | Run Rust backend tests |
| `npm run start:backend` | Run the release backend |
| `npm run preview` | Preview the built frontend |

## 📡 API reference

| Method and route | Purpose |
| --- | --- |
| `GET /api/health` | Backend health and version |
| `GET /api/market/chart/{symbol}?range=1mo&interval=1d` | Historical candles |
| `GET /api/market/quotes?symbols=AAPL,MSFT` | Batch quotes, limited to 25 symbols |
| `GET /api/market/search?q=AAPL` | Instrument search |
| `GET /api/sec/company/{symbol}` | SEC filer details and company facts |
| `GET /api/dbnomics/search?q=United%20States%20CPI` | Search DBnomics series |
| `GET /api/dbnomics/series/{provider}/{dataset}/{series}` | Fetch series observations |
| `GET /api/news?category=general` | Finnhub general, forex, crypto, or merger news |
| `GET /api/news/company/{symbol}?from=2026-01-01&to=2026-01-07` | Company news |

## 🗂️ Project structure

```text
src/        React and TypeScript frontend
backend/    Rust and Axum API
scripts/    Development and backend launchers
public/     Static assets and favicon
```

Vela attribution is included in [`NOTICE`](NOTICE).

## ⚠️ Prototype notice

Valhalla is a market research prototype, not a brokerage or investment recommendation service. Provider data may be delayed or incomplete. Yahoo Finance endpoints are unofficial and may change or become unavailable.
