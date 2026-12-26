use crate::AppState;
use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};
use tokio::sync::Semaphore;

const API_ROOT: &str = "https://api.db.nomics.world/v22";
const SEARCH_CACHE_TTL: Duration = Duration::from_secs(10 * 60);
const SERIES_CACHE_TTL: Duration = Duration::from_secs(6 * 60 * 60);
const MAX_CACHE_ENTRIES: usize = 384;

pub struct DbnomicsService {
    client: reqwest::Client,
    base_url: String,
    cache: Mutex<HashMap<String, (Instant, Value)>>,
    permits: Semaphore,
}

#[derive(Debug)]
enum DbnomicsError {
    Invalid,
    NotFound,
    Upstream,
    RateLimited,
}

impl DbnomicsError {
    fn response(self) -> (StatusCode, Json<Value>) {
        let (status, message) = match self {
            Self::Invalid => (StatusCode::BAD_REQUEST, "Invalid DBnomics search or series identifier"),
            Self::NotFound => (StatusCode::NOT_FOUND, "DBnomics series was not found"),
            Self::Upstream => (StatusCode::BAD_GATEWAY, "The Rust backend could not reach DBnomics. Check DNS, outbound HTTPS, and DBNOMICS_HTTP_PROXY."),
            Self::RateLimited => (StatusCode::SERVICE_UNAVAILABLE, "DBnomics request limit reached; try again shortly"),
        };
        (status, Json(serde_json::json!({ "error": message })))
    }
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DbnomicsSeriesMatch {
    pub provider_code: String,
    pub provider_name: Option<String>,
    pub dataset_code: String,
    pub dataset_name: Option<String>,
    pub series_code: String,
    pub series_name: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DbnomicsSearchResponse {
    pub results: Vec<DbnomicsSeriesMatch>,
    pub source: &'static str,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DbnomicsObservation {
    pub period: String,
    pub value: Option<f64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DbnomicsSeries {
    pub provider_code: String,
    pub provider_name: Option<String>,
    pub dataset_code: String,
    pub dataset_name: Option<String>,
    pub series_code: String,
    pub series_name: String,
    pub frequency: Option<String>,
    pub unit: Option<String>,
    pub observations: Vec<DbnomicsObservation>,
    pub source: &'static str,
}

#[derive(Deserialize)]
struct SearchQuery {
    q: String,
}

impl DbnomicsService {
    pub fn new() -> Result<Self, reqwest::Error> {
        let mut builder = reqwest::Client::builder()
            .timeout(Duration::from_secs(20))
            .user_agent("ValhallaMacroResearch/0.1");
        if let Ok(proxy) = std::env::var("DBNOMICS_HTTP_PROXY") {
            let proxy = proxy.trim();
            if !proxy.is_empty() {
                builder = builder.proxy(reqwest::Proxy::all(proxy)?);
            }
        }
        let client = builder.build()?;
        let base_url = std::env::var("DBNOMICS_BASE_URL")
            .ok()
            .map(|value| value.trim().trim_end_matches('/').to_owned())
            .filter(|value| !value.is_empty())
            .unwrap_or_else(|| API_ROOT.to_owned());
        Ok(Self {
            client,
            base_url,
            cache: Mutex::new(HashMap::new()),
            permits: Semaphore::new(4),
        })
    }

    async fn cached_json(
        &self,
        key: String,
        url: reqwest::Url,
        ttl: Duration,
    ) -> Result<Value, DbnomicsError> {
        if let Some((created, value)) = self.cache.lock().unwrap().get(&key) {
            if created.elapsed() < ttl {
                return Ok(value.clone());
            }
        }

        let _permit = self.permits.acquire().await.map_err(|_| DbnomicsError::Upstream)?;
        let response = self.client.get(url).send().await.map_err(|error| {
            tracing::warn!(error = ?error, "DBnomics request failed");
            DbnomicsError::Upstream
        })?;
        if response.status() == StatusCode::TOO_MANY_REQUESTS {
            return Err(DbnomicsError::RateLimited);
        }
        let value = response
            .error_for_status()
            .map_err(|error| {
                tracing::warn!(%error, "DBnomics returned an error status");
                DbnomicsError::Upstream
            })?
            .json::<Value>()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "DBnomics response could not be decoded");
                DbnomicsError::Upstream
            })?;

        let mut cache = self.cache.lock().unwrap();
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.retain(|_, (created, _)| created.elapsed() < SERIES_CACHE_TTL);
        }
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.clear();
        }
        cache.insert(key, (Instant::now(), value.clone()));
        Ok(value)
    }

    async fn search(&self, query: &str) -> Result<Vec<DbnomicsSeriesMatch>, DbnomicsError> {
        let query = query.trim();
        if query.is_empty() || query.chars().count() > 120 {
            return Err(DbnomicsError::Invalid);
        }
        let mut url = reqwest::Url::parse(&format!("{}/search", self.base_url))
            .map_err(|_| DbnomicsError::Upstream)?;
        url.query_pairs_mut().append_pair("q", query).append_pair("limit", "20");
        let response = self
            .cached_json(format!("search:{}", query.to_ascii_lowercase()), url, SEARCH_CACHE_TTL)
            .await?;
        let docs = dataset_docs(&response).ok_or(DbnomicsError::Upstream)?;
        let mut results = Vec::new();
        let mut series_lookup_failed = false;
        for dataset_doc in docs.iter().take(6) {
            let Some(provider_code) = field(dataset_doc, &["provider_code", "providerCode"]) else {
                continue;
            };
            let Some(dataset_code) = field(dataset_doc, &["dataset_code", "datasetCode", "code"]) else {
                continue;
            };
            match self.search_dataset_series(&provider_code, &dataset_code, query).await {
                Ok(matches) => results.extend(matches),
                Err(error) => {
                    series_lookup_failed = true;
                    tracing::warn!(provider = %provider_code, dataset = %dataset_code, error = ?error, "DBnomics dataset series search failed");
                }
            }
            if results.len() >= 20 {
                break;
            }
        }
        if results.is_empty() && series_lookup_failed {
            return Err(DbnomicsError::Upstream);
        }
        results.truncate(20);
        Ok(results)
    }

    async fn search_dataset_series(
        &self,
        provider: &str,
        dataset: &str,
        query: &str,
    ) -> Result<Vec<DbnomicsSeriesMatch>, DbnomicsError> {
        if !valid_code(provider, 32) || !valid_code(dataset, 96) {
            return Err(DbnomicsError::Invalid);
        }
        let mut url = reqwest::Url::parse(&format!("{}/series", self.base_url))
            .map_err(|_| DbnomicsError::Upstream)?;
        url.path_segments_mut()
            .map_err(|_| DbnomicsError::Upstream)?
            .pop_if_empty()
            .push(provider)
            .push(dataset);
        url.query_pairs_mut()
            .append_pair("q", query)
            .append_pair("limit", "8");
        let response = self
            .cached_json(
                format!("series-search:{provider}:{dataset}:{}", query.to_ascii_lowercase()),
                url,
                SEARCH_CACHE_TTL,
            )
            .await?;
        let docs = response
            .get("series")
            .and_then(|section| section.get("docs"))
            .and_then(Value::as_array)
            .ok_or(DbnomicsError::Upstream)?;
        Ok(parse_series_matches(docs))
    }

    async fn series(
        &self,
        provider: &str,
        dataset: &str,
        code: &str,
    ) -> Result<DbnomicsSeries, DbnomicsError> {
        if !valid_code(provider, 32) || !valid_code(dataset, 96) || !valid_code(code, 180) {
            return Err(DbnomicsError::Invalid);
        }
        let mut url = reqwest::Url::parse(&format!("{}/series", self.base_url))
            .map_err(|_| DbnomicsError::Upstream)?;
        url.path_segments_mut()
            .map_err(|_| DbnomicsError::Upstream)?
            .pop_if_empty()
            .push(provider)
            .push(dataset)
            .push(code);
        url.query_pairs_mut().append_pair("observations", "1");
        let response = self
            .cached_json(
                format!("series:{provider}:{dataset}:{code}"),
                url,
                SERIES_CACHE_TTL,
            )
            .await?;
        let doc = series_doc(&response).ok_or(DbnomicsError::NotFound)?;
        let periods = doc
            .get("period")
            .or_else(|| doc.get("periods"))
            .and_then(Value::as_array)
            .ok_or(DbnomicsError::NotFound)?;
        let values = doc
            .get("value")
            .or_else(|| doc.get("values"))
            .and_then(Value::as_array)
            .ok_or(DbnomicsError::NotFound)?;
        let observations = periods
            .iter()
            .zip(values.iter())
            .filter_map(|(period, value)| {
                let period = period.as_str()?.to_owned();
                let value = value
                    .as_f64()
                    .or_else(|| value.as_str().and_then(|text| text.parse::<f64>().ok()));
                Some(DbnomicsObservation { period, value })
            })
            .collect::<Vec<_>>();
        let start = observations.len().saturating_sub(600);
        let observations = observations.into_iter().skip(start).collect();
        Ok(DbnomicsSeries {
            provider_code: field(doc, &["provider_code", "providerCode"]).unwrap_or_else(|| provider.to_owned()),
            provider_name: field(doc, &["provider_name", "providerName"]),
            dataset_code: field(doc, &["dataset_code", "datasetCode"]).unwrap_or_else(|| dataset.to_owned()),
            dataset_name: field(doc, &["dataset_name", "datasetName"]),
            series_code: field(doc, &["series_code", "seriesCode"]).unwrap_or_else(|| code.to_owned()),
            series_name: field(doc, &["series_name", "seriesName", "name"]).unwrap_or_else(|| code.to_owned()),
            frequency: field(doc, &["@frequency", "frequency", "frequency_code", "frequencyCode"])
                .or_else(|| doc.pointer("/dimensions/FREQ").and_then(Value::as_str).map(str::to_owned)),
            unit: field(doc, &["unit", "unit_name", "unitName"]),
            observations,
            source: "DBnomics",
        })
    }
}

fn valid_code(value: &str, max_len: usize) -> bool {
    !value.is_empty()
        && value.len() <= max_len
        && value
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || b"._:-@".contains(&byte))
}

fn field(value: &Value, names: &[&str]) -> Option<String> {
    names.iter().find_map(|name| {
        value.get(*name).and_then(|entry| {
            entry
                .as_str()
                .map(str::to_owned)
                .or_else(|| entry.as_i64().map(|number| number.to_string()))
        })
    })
}

fn dataset_docs(value: &Value) -> Option<&Vec<Value>> {
    value
        .get("results")
        .and_then(|section| section.get("docs"))
        .and_then(Value::as_array)
        .or_else(|| {
            value
                .get("series")
                .and_then(|section| section.get("docs"))
                .and_then(Value::as_array)
        })
        .or_else(|| value.get("docs").and_then(Value::as_array))
}

fn parse_series_matches(docs: &[Value]) -> Vec<DbnomicsSeriesMatch> {
    docs
        .iter()
        .filter_map(|doc| {
            let provider_code = field(doc, &["provider_code", "providerCode"])?;
            let dataset_code = field(doc, &["dataset_code", "datasetCode"])?;
            let series_code = field(doc, &["series_code", "seriesCode"])?;
            Some(DbnomicsSeriesMatch {
                provider_name: field(doc, &["provider_name", "providerName"]),
                dataset_name: field(doc, &["dataset_name", "datasetName"]),
                series_name: field(doc, &["series_name", "seriesName", "name"])
                    .unwrap_or_else(|| series_code.clone()),
                provider_code,
                dataset_code,
                series_code,
            })
        })
        .collect()
}

fn series_doc(value: &Value) -> Option<&Value> {
    value
        .get("series")
        .and_then(|section| section.get("docs"))
        .and_then(Value::as_array)
        .and_then(|docs| docs.first())
        .or_else(|| value.get("series").filter(|section| section.is_object()))
        .or_else(|| value.get("docs").and_then(Value::as_array).and_then(|docs| docs.first()))
}

async fn search(
    State(state): State<AppState>,
    Query(query): Query<SearchQuery>,
) -> Result<Json<DbnomicsSearchResponse>, (StatusCode, Json<Value>)> {
    state
        .dbnomics
        .search(&query.q)
        .await
        .map(|results| Json(DbnomicsSearchResponse { results, source: "DBnomics" }))
        .map_err(DbnomicsError::response)
}

async fn series(
    State(state): State<AppState>,
    Path((provider, dataset, code)): Path<(String, String, String)>,
) -> Result<Json<DbnomicsSeries>, (StatusCode, Json<Value>)> {
    state
        .dbnomics
        .series(&provider, &dataset, &code)
        .await
        .map(Json)
        .map_err(DbnomicsError::response)
}

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/dbnomics/search", get(search))
        .route("/dbnomics/series/{provider}/{dataset}/{code}", get(series))
}
