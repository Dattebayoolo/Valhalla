pub mod config;
pub mod dbnomics;
pub mod finnhub;
pub mod market;
pub mod sec;

use axum::{Json, Router, http::StatusCode, routing::get};
use config::Config;
use dbnomics::DbnomicsService;
use finnhub::FinnhubService;
use market::MarketService;
use sec::SecService;
use serde::Serialize;
use std::sync::Arc;
use tower_http::{
    services::{ServeDir, ServeFile},
    trace::TraceLayer,
};

#[derive(Clone)]
pub struct AppState {
    pub dbnomics: Arc<DbnomicsService>,
    pub finnhub: Arc<FinnhubService>,
    pub market: Arc<MarketService>,
    pub sec: Arc<SecService>,
}

#[derive(Serialize)]
struct Health {
    status: &'static str,
    service: &'static str,
    version: &'static str,
}

async fn health() -> Json<Health> {
    Json(Health {
        status: "ok",
        service: "valhalla-backend",
        version: env!("CARGO_PKG_VERSION"),
    })
}

async fn api_not_found() -> (StatusCode, Json<serde_json::Value>) {
    (
        StatusCode::NOT_FOUND,
        Json(serde_json::json!({"error": "API route not found"})),
    )
}

pub fn app(config: &Config, state: AppState) -> Router {
    let api = Router::new()
        .route("/health", get(health))
        .merge(dbnomics::routes())
        .merge(finnhub::routes())
        .merge(market::routes())
        .merge(sec::routes())
        .fallback(api_not_found)
        .with_state(state);
    let router = Router::new().nest("/api", api);
    let router = if let Some(dir) = &config.static_dir {
        router.fallback_service(ServeDir::new(dir).fallback(ServeFile::new(dir.join("index.html"))))
    } else {
        router
    };
    router.layer(TraceLayer::new_for_http())
}

pub fn default_state() -> Result<AppState, reqwest::Error> {
    Ok(AppState {
        dbnomics: Arc::new(DbnomicsService::new()?),
        finnhub: Arc::new(FinnhubService::new()?),
        market: Arc::new(MarketService::new()?),
        sec: Arc::new(SecService::new()?),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::{Body, to_bytes},
        http::Request,
    };
    use tower::ServiceExt;

    #[tokio::test]
    async fn health_and_unknown_api_routes() {
        let config = Config {
            address: "127.0.0.1:3001".parse().unwrap(),
            static_dir: None,
        };
        let router = app(&config, default_state().unwrap());
        let response = router
            .clone()
            .oneshot(
                Request::builder()
                    .uri("/api/health")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        let body = to_bytes(response.into_body(), 1024).await.unwrap();
        let json: serde_json::Value = serde_json::from_slice(&body).unwrap();
        assert_eq!(json["status"], "ok");
        let response = router
            .oneshot(
                Request::builder()
                    .uri("/api/missing")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::NOT_FOUND);
    }
}
