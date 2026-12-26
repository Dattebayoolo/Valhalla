# Valhalla backend

The Rust service uses Axum and Tokio. The React application reaches it through the Vite `/api` proxy during development.

## Run locally

Install Rust with Cargo and the platform C/C++ build tools, then run `npm run dev` from the project root. This starts Vite and the Rust service together. The first Rust build may take a while.

On Windows GNU, install a MinGW-w64 GCC toolchain including `gcc`, `ar`, `as` and `dlltool` on PATH. The npm scripts also detect a workspace-local toolchain at `.local-tools/mingw64/bin`. That directory is ignored by Git. Windows MSVC builds require Visual Studio C++ Build Tools and the Windows SDK instead.

Use `npm run dev:backend` and `npm run dev:frontend` to run them separately. Run `npm run test:backend` for Rust tests and `npm run build:backend` for a release build.

## Configuration

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `BACKEND_HOST` | `127.0.0.1` | Backend bind address |
| `BACKEND_PORT` | `3001` | Backend port |
| `BACKEND_URL` | `http://127.0.0.1:3001` | Vite proxy target |
| `BACKEND_STATIC_DIR` | unset | Optional directory containing the built frontend and its `index.html` |
| `RUST_LOG` | `valhalla_backend=info,tower_http=info` | Rust log filter |

Set environment variables in the shell before starting the backend. Vite also reads `BACKEND_URL` from its environment files. For a single-process deployment, build the frontend with `npm run build`, set `BACKEND_STATIC_DIR` to the absolute path of `dist`, then run `npm run start:backend`.

## API

- `GET /api/health` reports service health and version.
- `GET /api/market/chart/AAPL?range=1mo&interval=1d` returns Yahoo Finance chart data with nullable OHLCV values.
- `GET /api/market/quotes?symbols=AAPL,MSFT` returns quotes and a list of unavailable symbols. Requests are limited to 25 symbols.

The Yahoo chart endpoint is unofficial and may be delayed, rate-limited or unavailable. The service caches successful responses for 45 seconds and limits concurrent upstream requests. Verify Yahoo's terms and applicable data licensing before deploying or redistributing data. No credentials are stored in the project.

## Structure

- `src/main.rs` starts the server and handles shutdown.
- `src/lib.rs` assembles the router and shared state.
- `src/config.rs` reads runtime configuration.
- `src/market.rs` contains the Yahoo adapter, cache and market routes.
