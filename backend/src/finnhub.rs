use crate::AppState;
use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::{HeaderValue, StatusCode, header},
    routing::get,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{
    collections::HashMap,
    time::{Duration, Instant},
};
use tokio::sync::{Mutex, Semaphore};

const API_ROOT: &str = "https://finnhub.io/api/v1";
const CACHE_TTL: Duration = Duration::from_secs(120);
const MAX_CACHE_ENTRIES: usize = 32;

pub struct FinnhubService {
    client: reqwest::Client,
    token: Option<HeaderValue>,
    cache: Mutex<HashMap<String, (Instant, Vec<FinnhubArticle>)>>,
    permits: Semaphore,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FinnhubArticle {
    #[serde(default)]
    pub category: Option<String>,
    #[serde(default)]
    pub datetime: i64,
    #[serde(default)]
    pub headline: String,
    #[serde(default)]
    pub id: Option<u64>,
    #[serde(default)]
    pub image: Option<String>,
    #[serde(default)]
    pub related: Option<String>,
    #[serde(default)]
    pub source: String,
    #[serde(default)]
    pub summary: Option<String>,
    #[serde(default)]
    pub url: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FinnhubNewsResponse {
    pub articles: Vec<FinnhubArticle>,
    pub source: &'static str,
}

#[derive(Debug)]
enum FinnhubError {
    NotConfigured,
    Invalid,
    Upstream,
    RateLimited,
}

impl FinnhubError {
    fn response(self) -> (StatusCode, Json<Value>) {
        let (status, message) = match self {
            Self::NotConfigured => (StatusCode::SERVICE_UNAVAILABLE, "Finnhub news is not configured. Set FINNHUB_API_KEY in .env.local and restart the Rust backend."),
            Self::Invalid => (StatusCode::BAD_REQUEST, "Invalid Finnhub news category, symbol, or date range"),
            Self::Upstream => (StatusCode::BAD_GATEWAY, "Finnhub news is temporarily unavailable"),
            Self::RateLimited => (StatusCode::SERVICE_UNAVAILABLE, "Finnhub rate limit reached; try again shortly"),
        };
        (status, Json(serde_json::json!({ "error": message })))
    }
}

#[derive(Deserialize)]
struct MarketNewsQuery {
    category: Option<String>,
}

#[derive(Deserialize)]
struct CompanyNewsQuery {
    from: String,
    to: String,
}

impl FinnhubService {
    pub fn new() -> Result<Self, reqwest::Error> {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(12))
            .user_agent("ValhallaMarketTerminal/0.1")
            .build()?;
        let token = std::env::var("FINNHUB_API_KEY")
            .ok()
            .map(|value| value.trim().to_owned())
            .filter(|value| !value.is_empty())
            .and_then(|value| HeaderValue::from_str(&value).ok());
        Ok(Self {
            client,
            token,
            cache: Mutex::new(HashMap::new()),
            permits: Semaphore::new(3),
        })
    }

    async fn get_articles(&self, key: String, path: &str, params: &[(&str, &str)]) -> Result<Vec<FinnhubArticle>, FinnhubError> {
        let token = self.token.as_ref().ok_or(FinnhubError::NotConfigured)?;
        {
            let cache = self.cache.lock().await;
            if let Some((created, articles)) = cache.get(&key) {
                if created.elapsed() < CACHE_TTL { return Ok(articles.clone()); }
            }
        }
        let _permit = self.permits.acquire().await.map_err(|_| FinnhubError::Upstream)?;
        let url = format!("{API_ROOT}/{path}");
        let response = self.client
            .get(url)
            .header("X-Finnhub-Token", token.clone())
            .header(header::ACCEPT, "application/json")
            .query(params)
            .send()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "Finnhub request failed");
                FinnhubError::Upstream
            })?;
        if response.status() == StatusCode::TOO_MANY_REQUESTS { return Err(FinnhubError::RateLimited); }
        let articles = response
            .error_for_status()
            .map_err(|error| {
                tracing::warn!(%error, "Finnhub returned an error status");
                FinnhubError::Upstream
            })?
            .json::<Vec<FinnhubArticle>>()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "Finnhub response could not be decoded");
                FinnhubError::Upstream
            })?;
        let mut cache = self.cache.lock().await;
        if cache.len() >= MAX_CACHE_ENTRIES { cache.retain(|_, (created, _)| created.elapsed() < CACHE_TTL); }
        if cache.len() >= MAX_CACHE_ENTRIES { cache.clear(); }
        cache.insert(key, (Instant::now(), articles.clone()));
        Ok(articles)
    }

    async fn market_news(&self, category: &str) -> Result<Vec<FinnhubArticle>, FinnhubError> {
        if !matches!(category, "general" | "forex" | "crypto" | "merger") { return Err(FinnhubError::Invalid); }
        self.get_articles(format!("market:{category}"), "news", &[("category", category)]).await
    }

    async fn company_news(&self, symbol: &str, from: &str, to: &str) -> Result<Vec<FinnhubArticle>, FinnhubError> {
        let symbol = symbol.trim().to_ascii_uppercase();
        if symbol.is_empty() || symbol.len() > 16 || !symbol.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'.' | b'-')) || !valid_date(from) || !valid_date(to) || from > to {
            return Err(FinnhubError::Invalid);
        }
        self.get_articles(
            format!("company:{symbol}:{from}:{to}"),
            &format!("company-news?symbol={symbol}"),
            &[("from", from), ("to", to)],
        ).await
    }
}

fn valid_date(value: &str) -> bool {
    value.len() == 10
        && value.as_bytes().get(4) == Some(&b'-')
        && value.as_bytes().get(7) == Some(&b'-')
        && value.bytes().enumerate().all(|(index, byte)| index == 4 || index == 7 || byte.is_ascii_digit())
}

async fn market_news(
    State(state): State<AppState>,
    Query(query): Query<MarketNewsQuery>,
) -> Result<Json<FinnhubNewsResponse>, (StatusCode, Json<Value>)> {
    state.finnhub.market_news(query.category.as_deref().unwrap_or("general")).await
        .map(|articles| Json(FinnhubNewsResponse { articles, source: "Finnhub" }))
        .map_err(FinnhubError::response)
}

async fn company_news(
    State(state): State<AppState>,
    Path(symbol): Path<String>,
    Query(query): Query<CompanyNewsQuery>,
) -> Result<Json<FinnhubNewsResponse>, (StatusCode, Json<Value>)> {
    state.finnhub.company_news(&symbol, &query.from, &query.to).await
        .map(|articles| Json(FinnhubNewsResponse { articles, source: "Finnhub" }))
        .map_err(FinnhubError::response)
}

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/news", get(market_news))
        .route("/news/company/{symbol}", get(company_news))
}
