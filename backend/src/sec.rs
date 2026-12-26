use crate::AppState;
use axum::{
    Json, Router,
    extract::{Path, State},
    http::{HeaderValue, StatusCode, header},
    routing::get,
};
use serde::Serialize;
use serde_json::Value;
use std::{
    collections::HashMap,
    time::{Duration, Instant},
};
use tokio::{sync::Mutex, time::sleep};

const DIRECTORY_URL: &str = "https://www.sec.gov/files/company_tickers.json";
const CACHE_TTL: Duration = Duration::from_secs(15 * 60);
const DIRECTORY_TTL: Duration = Duration::from_secs(24 * 60 * 60);
const MIN_REQUEST_INTERVAL: Duration = Duration::from_millis(125);
const MAX_CACHE_ENTRIES: usize = 256;

#[derive(Clone)]
struct SecCompanyIdentity {
    cik: String,
    name: String,
}

pub struct SecService {
    client: reqwest::Client,
    user_agent: Option<HeaderValue>,
    directory: Mutex<Option<(Instant, HashMap<String, SecCompanyIdentity>)>>,
    cache: Mutex<HashMap<String, (Instant, Value)>>,
    rate_gate: Mutex<Option<Instant>>,
}

#[derive(Debug)]
enum SecError {
    NotConfigured,
    InvalidSymbol,
    CompanyNotFound,
    Upstream,
    RateLimited,
}

impl SecError {
    fn response(self) -> (StatusCode, Json<Value>) {
        let (status, message) = match self {
            Self::NotConfigured => (
                StatusCode::SERVICE_UNAVAILABLE,
                "SEC data is not configured. Set SEC_USER_AGENT and restart the Rust backend.",
            ),
            Self::InvalidSymbol => (StatusCode::BAD_REQUEST, "Invalid SEC company symbol"),
            Self::CompanyNotFound => (StatusCode::NOT_FOUND, "No SEC filer found for this symbol"),
            Self::Upstream => (StatusCode::BAD_GATEWAY, "SEC EDGAR data is temporarily unavailable"),
            Self::RateLimited => (StatusCode::SERVICE_UNAVAILABLE, "SEC EDGAR rate limit reached"),
        };
        (status, Json(serde_json::json!({ "error": message })))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SecCompanyData {
    pub symbol: String,
    pub cik: String,
    pub name: String,
    pub filings: Vec<SecFiling>,
    pub financials: Vec<SecFinancialFact>,
    pub facts_available: bool,
    pub source: &'static str,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SecFiling {
    pub accession_number: String,
    pub form: String,
    pub filed: String,
    pub report_date: Option<String>,
    pub primary_document: Option<String>,
    pub url: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SecFinancialFact {
    pub metric: String,
    pub tag: String,
    pub value: f64,
    pub unit: String,
    pub period_label: String,
    pub period_start: Option<String>,
    pub period_end: String,
    pub filed: String,
    pub form: String,
    pub frame: Option<String>,
}

struct MetricSpec {
    metric: &'static str,
    tags: &'static [&'static str],
    preferred_unit: &'static str,
}

const METRICS: &[MetricSpec] = &[
    MetricSpec {
        metric: "Revenue",
        tags: &[
            "RevenueFromContractWithCustomerExcludingAssessedTax",
            "RevenueFromContractWithCustomerIncludingAssessedTax",
            "SalesRevenueNet",
            "Revenues",
        ],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Net income",
        tags: &["NetIncomeLoss", "ProfitLoss"],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Diluted EPS",
        tags: &["EarningsPerShareDiluted"],
        preferred_unit: "USD / shares",
    },
    MetricSpec {
        metric: "Total assets",
        tags: &["Assets"],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Total liabilities",
        tags: &["Liabilities"],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Stockholders' equity",
        tags: &["StockholdersEquity"],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Cash and equivalents",
        tags: &[
            "CashAndCashEquivalentsAtCarryingValue",
            "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents",
        ],
        preferred_unit: "USD",
    },
    MetricSpec {
        metric: "Operating cash flow",
        tags: &["NetCashProvidedByUsedInOperatingActivities"],
        preferred_unit: "USD",
    },
];

impl SecService {
    pub fn new() -> Result<Self, reqwest::Error> {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(20))
            .build()?;
        let user_agent = std::env::var("SEC_USER_AGENT")
            .ok()
            .map(|value| value.trim().to_owned())
            .filter(|value| !value.is_empty())
            .and_then(|value| HeaderValue::from_str(&value).ok());
        Ok(Self {
            client,
            user_agent,
            directory: Mutex::new(None),
            cache: Mutex::new(HashMap::new()),
            rate_gate: Mutex::new(None),
        })
    }

    async fn wait_for_fair_access_slot(&self) {
        let mut last_request = self.rate_gate.lock().await;
        if let Some(last) = *last_request {
            let elapsed = last.elapsed();
            if elapsed < MIN_REQUEST_INTERVAL {
                sleep(MIN_REQUEST_INTERVAL - elapsed).await;
            }
        }
        *last_request = Some(Instant::now());
    }

    async fn fetch_json(&self, url: &str) -> Result<Value, SecError> {
        let user_agent = self.user_agent.as_ref().ok_or(SecError::NotConfigured)?;
        self.wait_for_fair_access_slot().await;
        let response = self
            .client
            .get(url)
            .header(header::USER_AGENT, user_agent.clone())
            .header(header::ACCEPT, "application/json")
            .send()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "SEC EDGAR request failed");
                SecError::Upstream
            })?;
        if response.status() == StatusCode::TOO_MANY_REQUESTS {
            return Err(SecError::RateLimited);
        }
        response
            .error_for_status()
            .map_err(|error| {
                tracing::warn!(%error, "SEC EDGAR returned an error status");
                SecError::Upstream
            })?
            .json::<Value>()
            .await
            .map_err(|error| {
                tracing::warn!(%error, "SEC EDGAR JSON response could not be decoded");
                SecError::Upstream
            })
    }

    async fn company_directory(&self) -> Result<HashMap<String, SecCompanyIdentity>, SecError> {
        let mut cached = self.directory.lock().await;
        if let Some((created, companies)) = cached.as_ref() {
            if created.elapsed() < DIRECTORY_TTL {
                return Ok(companies.clone());
            }
        }
        let response = self.fetch_json(DIRECTORY_URL).await?;
        let mut companies = HashMap::new();
        if let Some(rows) = response.as_object() {
            for row in rows.values() {
                let Some(ticker) = row.get("ticker").and_then(Value::as_str) else {
                    continue;
                };
                let cik = row
                    .get("cik_str")
                    .and_then(|value| value.as_u64().map(|number| number.to_string()).or_else(|| value.as_str().map(str::to_owned)))
                    .and_then(|value| value.parse::<u64>().ok())
                    .map(|number| format!("{number:010}"));
                let Some(cik) = cik else { continue };
                let name = row
                    .get("title")
                    .and_then(Value::as_str)
                    .unwrap_or(ticker)
                    .to_owned();
                companies.insert(
                    ticker.trim().to_ascii_uppercase(),
                    SecCompanyIdentity { cik, name },
                );
            }
        }
        if companies.is_empty() {
            return Err(SecError::Upstream);
        }
        *cached = Some((Instant::now(), companies.clone()));
        Ok(companies)
    }

    async fn cached_json(&self, key: &str, url: &str) -> Result<Value, SecError> {
        let mut cache = self.cache.lock().await;
        if let Some((created, value)) = cache.get(key) {
            if created.elapsed() < CACHE_TTL {
                return Ok(value.clone());
            }
        }
        let value = self.fetch_json(url).await?;
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.retain(|_, (created, _)| created.elapsed() < CACHE_TTL);
        }
        if cache.len() >= MAX_CACHE_ENTRIES {
            cache.clear();
        }
        cache.insert(key.to_owned(), (Instant::now(), value.clone()));
        Ok(value)
    }

    async fn company(&self, symbol: &str) -> Result<SecCompanyData, SecError> {
        let symbol = symbol.trim().to_ascii_uppercase();
        if symbol.is_empty()
            || symbol.len() > 16
            || !symbol
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'.' | b'-'))
        {
            return Err(SecError::InvalidSymbol);
        }
        let directory = self.company_directory().await?;
        let sec_symbol = symbol.replace('.', "-");
        let company = directory
            .get(&symbol)
            .or_else(|| directory.get(&sec_symbol))
            .ok_or(SecError::CompanyNotFound)?;
        let cik_number = company.cik.parse::<u64>().map_err(|_| SecError::Upstream)?;
        let archive_cik = cik_number.to_string();
        let submissions_url = format!("https://data.sec.gov/submissions/CIK{}.json", company.cik);
        let facts_url = format!(
            "https://data.sec.gov/api/xbrl/companyfacts/CIK{}.json",
            company.cik
        );
        let submissions_key = format!("submissions:{}", company.cik);
        let facts_key = format!("facts:{}", company.cik);
        let (submissions, facts) = tokio::join!(
            self.cached_json(&submissions_key, &submissions_url),
            self.cached_json(&facts_key, &facts_url),
        );
        let submissions = submissions?;
        let filings = parse_recent_filings(&submissions, &archive_cik);
        let (financials, facts_available) = match facts {
            Ok(value) => (parse_financial_facts(&value), true),
            Err(error) => {
                tracing::warn!(symbol, ?error, "SEC companyfacts unavailable for filer");
                (Vec::new(), false)
            }
        };
        Ok(SecCompanyData {
            symbol,
            cik: company.cik.clone(),
            name: company.name.clone(),
            filings,
            financials,
            facts_available,
            source: "SEC EDGAR",
        })
    }
}

fn value_string(value: Option<&Value>) -> Option<String> {
    value
        .and_then(Value::as_str)
        .map(str::to_owned)
        .or_else(|| value.and_then(Value::as_i64).map(|number| number.to_string()))
}

fn parse_recent_filings(submissions: &Value, archive_cik: &str) -> Vec<SecFiling> {
    let Some(recent) = submissions.get("filings").and_then(|value| value.get("recent")) else {
        return Vec::new();
    };
    let forms = recent.get("form").and_then(Value::as_array);
    let accessions = recent.get("accessionNumber").and_then(Value::as_array);
    let dates = recent.get("filingDate").and_then(Value::as_array);
    let report_dates = recent.get("reportDate").and_then(Value::as_array);
    let primary_documents = recent.get("primaryDocument").and_then(Value::as_array);
    let Some(forms) = forms else { return Vec::new() };
    let mut filings = Vec::new();
    for index in 0..forms.len() {
        let Some(form) = forms.get(index).and_then(Value::as_str) else {
            continue;
        };
        if !matches!(form, "10-K" | "10-Q" | "8-K" | "4" | "4/A") {
            continue;
        }
        let accession = accessions
            .and_then(|values| values.get(index))
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned();
        let document = primary_documents
            .and_then(|values| values.get(index))
            .and_then(Value::as_str)
            .map(str::to_owned);
        let url = if !accession.is_empty() {
            document.as_ref().map(|primary| {
                let accession_path = accession.replace('-', "");
                format!(
                    "https://www.sec.gov/Archives/edgar/data/{archive_cik}/{accession_path}/{primary}"
                )
            })
        } else {
            None
        };
        filings.push(SecFiling {
            accession_number: accession,
            form: form.to_owned(),
            filed: dates
                .and_then(|values| values.get(index))
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned(),
            report_date: report_dates
                .and_then(|values| values.get(index))
                .and_then(Value::as_str)
                .filter(|value| !value.is_empty())
                .map(str::to_owned),
            primary_document: document,
            url,
        });
    }
    filings.sort_by(|left, right| right.filed.cmp(&left.filed));
    filings.truncate(120);
    filings
}

fn parse_financial_facts(company_facts: &Value) -> Vec<SecFinancialFact> {
    let Some(us_gaap) = company_facts
        .get("facts")
        .and_then(|value| value.get("us-gaap"))
    else {
        return Vec::new();
    };
    let mut output = Vec::new();
    for metric in METRICS {
        let Some((tag, unit_name, observations)) = metric.tags.iter().find_map(|tag| {
            let units = us_gaap.get(*tag)?.get("units")?.as_object()?;
            let unit_name = if units.contains_key(metric.preferred_unit) {
                metric.preferred_unit
            } else {
                units.keys().next()?.as_str()
            };
            let observations = units.get(unit_name)?.as_array()?;
            (!observations.is_empty()).then_some((*tag, unit_name, observations))
        }) else {
            continue;
        };
        let mut latest_by_period: HashMap<String, Value> = HashMap::new();
        for observation in observations {
            let Some(form) = observation.get("form").and_then(Value::as_str) else {
                continue;
            };
            if !matches!(form, "10-K" | "10-Q") {
                continue;
            }
            let Some(end) = observation.get("end").and_then(Value::as_str) else {
                continue;
            };
            if observation.get("val").and_then(Value::as_f64).is_none() {
                continue;
            }
            let start = value_string(observation.get("start")).unwrap_or_default();
            let fiscal_period = value_string(observation.get("fp")).unwrap_or_default();
            let fiscal_year = value_string(observation.get("fy")).unwrap_or_default();
            let key = format!("{form}:{fiscal_year}:{fiscal_period}:{start}:{end}");
            let filed = observation
                .get("filed")
                .and_then(Value::as_str)
                .unwrap_or_default();
            let replace = latest_by_period
                .get(&key)
                .and_then(|current| current.get("filed"))
                .and_then(Value::as_str)
                .map(|current| filed > current)
                .unwrap_or(true);
            if replace {
                latest_by_period.insert(key, observation.clone());
            }
        }
        let mut periods = latest_by_period.into_values().collect::<Vec<_>>();
        periods.sort_by(|left, right| {
            let left_end = left.get("end").and_then(Value::as_str).unwrap_or_default();
            let right_end = right.get("end").and_then(Value::as_str).unwrap_or_default();
            right_end.cmp(left_end).then_with(|| {
                let left_filed = left.get("filed").and_then(Value::as_str).unwrap_or_default();
                let right_filed = right.get("filed").and_then(Value::as_str).unwrap_or_default();
                right_filed.cmp(left_filed)
            })
        });
        for observation in periods.into_iter().take(6) {
            let Some(value) = observation.get("val").and_then(Value::as_f64) else {
                continue;
            };
            let fiscal_period = value_string(observation.get("fp")).unwrap_or_default();
            let fiscal_year = value_string(observation.get("fy")).unwrap_or_default();
            let period_label = if !fiscal_period.is_empty() && !fiscal_year.is_empty() {
                format!("{fiscal_period} {fiscal_year}")
            } else {
                observation
                    .get("end")
                    .and_then(Value::as_str)
                    .unwrap_or("Reported period")
                    .to_owned()
            };
            output.push(SecFinancialFact {
                metric: metric.metric.to_owned(),
                tag: tag.to_owned(),
                value,
                unit: unit_name.to_owned(),
                period_label,
                period_start: observation
                    .get("start")
                    .and_then(Value::as_str)
                    .map(str::to_owned),
                period_end: observation
                    .get("end")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_owned(),
                filed: observation
                    .get("filed")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_owned(),
                form: observation
                    .get("form")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_owned(),
                frame: observation
                    .get("frame")
                    .and_then(Value::as_str)
                    .map(str::to_owned),
            });
        }
    }
    output
}

async fn company(
    State(state): State<AppState>,
    Path(symbol): Path<String>,
) -> Result<Json<SecCompanyData>, (StatusCode, Json<Value>)> {
    state
        .sec
        .company(&symbol)
        .await
        .map(Json)
        .map_err(SecError::response)
}

pub fn routes() -> Router<AppState> {
    Router::new().route("/sec/company/{symbol}", get(company))
}
