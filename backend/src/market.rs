use crate::AppState;
use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};
use tokio::{sync::Semaphore, task::JoinSet};

const CACHE_TTL: Duration = Duration::from_secs(45);
const MAX_CACHE_ENTRIES: usize = 512;
const MAX_SYMBOLS: usize = 25;

pub struct MarketService {
    client: reqwest::Client,
    cache: Mutex<HashMap<String, (Instant, Chart)>>,
    search_cache: Mutex<HashMap<String, (Instant, Vec<SearchInstrument>)>>,
    permits: Semaphore,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Chart {
    pub symbol: String,
    pub currency: Option<String>,
    pub exchange: Option<String>,
    pub exchange_timezone_name: Option<String>,
    pub price: Option<f64>,
    pub previous_close: Option<f64>,
    pub market_time: Option<i64>,
    pub candles: Vec<Candle>,
    pub source: &'static str,
}

#[derive(Clone, Serialize)]
pub struct Candle {
    pub time: i64,
    pub open: Option<f64>,
    pub high: Option<f64>,
    pub low: Option<f64>,
    pub close: Option<f64>,
    pub volume: Option<u64>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchInstrument {
    pub symbol: String,
    pub short_name: Option<String>,
    pub long_name: Option<String>,
    pub exchange: Option<String>,
    pub exchange_display: Option<String>,
    pub quote_type: Option<String>,
    pub type_display: Option<String>,
    pub currency: Option<String>,
    pub regular_market_price: Option<f64>,
    pub regular_market_change: Option<f64>,
    pub regular_market_change_percent: Option<f64>,
    pub regular_market_time: Option<i64>,
}

#[derive(Deserialize)]
struct YahooSearchResponse {
    #[serde(default)]
    quotes: Vec<YahooSearchQuote>,
}

#[derive(Deserialize)]
struct YahooSearchQuote {
    symbol: String,
    #[serde(rename = "shortname")]
    short_name: Option<String>,
    #[serde(rename = "longname")]
    long_name: Option<String>,
    exchange: Option<String>,
    #[serde(rename = "exchDisp")]
    exchange_display: Option<String>,
    #[serde(rename = "quoteType")]
    quote_type: Option<String>,
    #[serde(rename = "typeDisp")]
    type_display: Option<String>,
    currency: Option<String>,
    #[serde(rename = "regularMarketPrice")]
    regular_market_price: Option<f64>,
    #[serde(rename = "regularMarketChange")]
    regular_market_change: Option<f64>,
    #[serde(rename = "regularMarketChangePercent")]
    regular_market_change_percent: Option<f64>,
    #[serde(rename = "regularMarketTime")]
    regular_market_time: Option<i64>,
}

#[derive(Deserialize)]
struct YahooResponse {
    chart: YahooChart,
}
#[derive(Deserialize)]
struct YahooChart {
    result: Option<Vec<YahooResult>>,
    error: Option<serde_json::Value>,
}
#[derive(Deserialize)]
struct YahooResult {
    meta: YahooMeta,
    timestamp: Option<Vec<i64>>,
    indicators: YahooIndicators,
}
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct YahooMeta {
    symbol: String,
    currency: Option<String>,
    exchange_name: Option<String>,
    exchange_timezone_name: Option<String>,
    regular_market_price: Option<f64>,
    regular_market_previous_close: Option<f64>,
    chart_previous_close: Option<f64>,
    regular_market_time: Option<i64>,
}
#[derive(Deserialize)]
struct YahooIndicators {
    quote: Vec<YahooQuote>,
}
#[derive(Deserialize)]
struct YahooQuote {
    open: Option<Vec<Option<f64>>>,
    high: Option<Vec<Option<f64>>>,
    low: Option<Vec<Option<f64>>>,
    close: Option<Vec<Option<f64>>>,
    volume: Option<Vec<Option<u64>>>,
}

fn at<T: Copy>(values: &Option<Vec<Option<T>>>, index: usize) -> Option<T> {
    values.as_ref()?.get(index).copied().flatten()
}

fn parse_chart(response: YahooResponse) -> Result<Chart, MarketError> {
    if response.chart.error.is_some() {
        return Err(MarketError::Upstream);
    }
    let result = response
        .chart
        .result
        .and_then(|r| r.into_iter().next())
        .ok_or(MarketError::Upstream)?;
    let quote = result
        .indicators
        .quote
        .first()
        .ok_or(MarketError::Upstream)?;
    let candles = result
        .timestamp
        .unwrap_or_default()
        .into_iter()
        .enumerate()
        .map(|(i, time)| Candle {
            time,
            open: at(&quote.open, i),
            high: at(&quote.high, i),
            low: at(&quote.low, i),
            close: at(&quote.close, i),
            volume: at(&quote.volume, i),
        })
        .collect();
    let meta = result.meta;
    Ok(Chart {
        symbol: meta.symbol,
        currency: meta.currency,
        exchange: meta.exchange_name,
        exchange_timezone_name: meta.exchange_timezone_name,
        price: meta.regular_market_price,
        previous_close: meta
            .regular_market_previous_close
            .or(meta.chart_previous_close),
        market_time: meta.regular_market_time,
        candles,
        source: "Yahoo Finance",
    })
}

#[derive(Debug)]
enum MarketError {
    Invalid,
    Upstream,
    RateLimited,
}

impl MarketError {
    fn response(self) -> (StatusCode, Json<serde_json::Value>) {
        let (status, message) = match self {
            Self::Invalid => (
                StatusCode::BAD_REQUEST,
                "Invalid symbol, range, interval or search query",
            ),
            Self::Upstream => (StatusCode::BAD_GATEWAY, "Market data provider unavailable"),
            Self::RateLimited => (
                StatusCode::SERVICE_UNAVAILABLE,
                "Market data provider rate limit reached",
            ),
        };
        (status, Json(serde_json::json!({ "error": message })))
    }
}

fn valid_symbol(symbol: &str) -> bool {
    !symbol.is_empty()
        && symbol.len() <= 32
        && symbol
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || b"^.= -".contains(&c) && c != b' ')
}

impl MarketService {
    pub fn new() -> Result<Self, reqwest::Error> {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(12))
            .user_agent("ValhallaMarketTerminal/0.1")
            .build()?;
        Ok(Self {
            client,
            cache: Mutex::new(HashMap::new()),
            search_cache: Mutex::new(HashMap::new()),
            permits: Semaphore::new(6),
        })
    }

    async fn search(&self, query: &str) -> Result<Vec<SearchInstrument>, MarketError> {
        let query = query.trim();
        if query.is_empty() || query.chars().count() > 80 {
            return Err(MarketError::Invalid);
        }
        let key = query.to_ascii_lowercase();
        if let Some((time, results)) = self.search_cache.lock().unwrap().get(&key) {
            if time.elapsed() < CACHE_TTL {
                return Ok(results.clone());
            }
        }
        let _permit = self
            .permits
            .acquire()
            .await
            .map_err(|_| MarketError::Upstream)?;
        let response = self
            .client
            .get("https://query1.finance.yahoo.com/v1/finance/search")
            .query(&[("q", query), ("quotesCount", "30"), ("newsCount", "0")])
            .send()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "Yahoo symbol search failed");
                MarketError::Upstream
            })?;
        if response.status() == StatusCode::TOO_MANY_REQUESTS {
            return Err(MarketError::RateLimited);
        }
        let response = response
            .error_for_status()
            .map_err(|error| {
                tracing::warn!(%error, "Yahoo symbol search returned an error status");
                MarketError::Upstream
            })?
            .json::<YahooSearchResponse>()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "Yahoo symbol search response could not be decoded");
                MarketError::Upstream
            })?;
        let results: Vec<_> = response
            .quotes
            .into_iter()
            .filter(|quote| valid_symbol(&quote.symbol))
            .map(|quote| SearchInstrument {
                symbol: quote.symbol,
                short_name: quote.short_name,
                long_name: quote.long_name,
                exchange: quote.exchange,
                exchange_display: quote.exchange_display,
                quote_type: quote.quote_type,
                type_display: quote.type_display,
                currency: quote.currency,
                regular_market_price: quote.regular_market_price,
                regular_market_change: quote.regular_market_change,
                regular_market_change_percent: quote.regular_market_change_percent,
                regular_market_time: quote.regular_market_time,
            })
            .collect();
        let mut cache = self.search_cache.lock().unwrap();
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.retain(|_, (time, _)| time.elapsed() < CACHE_TTL);
        }
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.clear();
        }
        cache.insert(key, (Instant::now(), results.clone()));
        Ok(results)
    }

    async fn chart(&self, symbol: &str, range: &str, interval: &str) -> Result<Chart, MarketError> {
        let symbol = symbol.to_ascii_uppercase();
        if !valid_symbol(&symbol)
            || ![
                "1d", "5d", "1mo", "3mo", "6mo", "ytd", "1y", "2y", "5y", "10y", "max",
            ]
            .contains(&range)
            || !["1m", "2m", "5m", "15m", "30m", "60m", "1d", "1wk", "1mo"].contains(&interval)
        {
            return Err(MarketError::Invalid);
        }
        let key = format!("{symbol}:{range}:{interval}");
        if let Some((time, chart)) = self.cache.lock().unwrap().get(&key) {
            if time.elapsed() < CACHE_TTL {
                return Ok(chart.clone());
            }
        }
        let _permit = self
            .permits
            .acquire()
            .await
            .map_err(|_| MarketError::Upstream)?;
        let mut url = reqwest::Url::parse("https://query1.finance.yahoo.com/v8/finance/chart/")
            .map_err(|_| MarketError::Upstream)?;
        url.path_segments_mut()
            .map_err(|_| MarketError::Upstream)?
            .pop_if_empty()
            .push(&symbol);
        let response = self
            .client
            .get(url)
            .query(&[("range", range), ("interval", interval)])
            .send()
            .await
            .map_err(|error| {
                tracing::warn!(symbol, %error, "Yahoo request failed");
                MarketError::Upstream
            })?;
        if response.status() == StatusCode::TOO_MANY_REQUESTS {
            return Err(MarketError::RateLimited);
        }
        let response = response
            .error_for_status()
            .map_err(|error| {
                tracing::warn!(symbol, %error, "Yahoo returned an error status");
                MarketError::Upstream
            })?
            .json::<YahooResponse>()
            .await
            .map_err(|error| {
                tracing::warn!(symbol, %error, "Yahoo response could not be decoded");
                MarketError::Upstream
            })?;
        let chart = parse_chart(response)?;
        let mut cache = self.cache.lock().unwrap();
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.retain(|_, (time, _)| time.elapsed() < CACHE_TTL);
        }
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.clear();
        }
        cache.insert(key, (Instant::now(), chart.clone()));
        Ok(chart)
    }
}

#[derive(Deserialize)]
struct SearchQuery {
    q: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SearchResponse {
    results: Vec<SearchInstrument>,
    source: &'static str,
}

async fn search(
    State(state): State<AppState>,
    Query(query): Query<SearchQuery>,
) -> Result<Json<SearchResponse>, (StatusCode, Json<serde_json::Value>)> {
    state
        .market
        .search(&query.q)
        .await
        .map(|results| {
            Json(SearchResponse {
                results,
                source: "Yahoo Finance",
            })
        })
        .map_err(MarketError::response)
}

#[derive(Deserialize)]
struct ChartQuery {
    range: Option<String>,
    interval: Option<String>,
}

async fn chart(
    State(state): State<AppState>,
    Path(symbol): Path<String>,
    Query(query): Query<ChartQuery>,
) -> Result<Json<Chart>, (StatusCode, Json<serde_json::Value>)> {
    state
        .market
        .chart(
            &symbol,
            query.range.as_deref().unwrap_or("1mo"),
            query.interval.as_deref().unwrap_or("1d"),
        )
        .await
        .map(Json)
        .map_err(MarketError::response)
}

#[derive(Deserialize)]
struct QuotesQuery {
    symbols: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Quote {
    symbol: String,
    currency: Option<String>,
    price: Option<f64>,
    previous_close: Option<f64>,
    market_time: Option<i64>,
    volume: Option<u64>,
    source: &'static str,
}

#[derive(Serialize)]
struct QuoteBatch {
    quotes: Vec<Quote>,
    unavailable: Vec<String>,
}

async fn quotes(
    State(state): State<AppState>,
    Query(query): Query<QuotesQuery>,
) -> Result<Json<QuoteBatch>, (StatusCode, Json<serde_json::Value>)> {
    let symbols: Vec<_> = query
        .symbols
        .split(',')
        .map(|s| s.trim().to_ascii_uppercase())
        .collect();
    if symbols.is_empty() || symbols.len() > MAX_SYMBOLS || symbols.iter().any(|s| !valid_symbol(s))
    {
        return Err(MarketError::Invalid.response());
    }
    let mut tasks = JoinSet::new();
    for symbol in symbols {
        let market = Arc::clone(&state.market);
        tasks.spawn(async move {
            let result = market.chart(&symbol, "1d", "5m").await;
            (symbol, result)
        });
    }
    let mut batch = QuoteBatch {
        quotes: Vec::new(),
        unavailable: Vec::new(),
    };
    while let Some(task) = tasks.join_next().await {
        if let Ok((symbol, result)) = task {
            match result {
                Ok(chart) => batch.quotes.push(Quote {
                    symbol: chart.symbol,
                    currency: chart.currency,
                    price: chart.price,
                    previous_close: chart.previous_close,
                    market_time: chart.market_time,
                    volume: chart
                        .candles
                        .iter()
                        .filter_map(|c| c.volume)
                        .reduce(|a, b| a.saturating_add(b)),
                    source: chart.source,
                }),
                Err(_) => batch.unavailable.push(symbol),
            }
        }
    }
    Ok(Json(batch))
}

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/market/chart/{symbol}", get(chart))
        .route("/market/quotes", get(quotes))
        .route("/market/search", get(search))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_symbols() {
        assert!(valid_symbol("BRK-B"));
        assert!(valid_symbol("^GSPC"));
        assert!(valid_symbol("EURUSD=X"));
        assert!(!valid_symbol("../secret"));
        assert!(!valid_symbol(""));
    }

    #[test]
    fn maps_nullable_candles() {
        let response = serde_json::from_value(serde_json::json!({
            "chart": { "error": null, "result": [{
                "meta": { "symbol": "AAPL", "regularMarketPrice": 12.0, "chartPreviousClose": 10.0 },
                "timestamp": [1, 2],
                "indicators": { "quote": [{ "open": [10.0, null], "close": [11.0, 12.0], "volume": [3, 4] }] }
            }] }
        })).unwrap();
        let chart = parse_chart(response).unwrap();
        assert_eq!(chart.price, Some(12.0));
        assert_eq!(chart.previous_close, Some(10.0));
        assert_eq!(chart.candles.len(), 2);
        assert_eq!(chart.candles[1].open, None);
    }
}
