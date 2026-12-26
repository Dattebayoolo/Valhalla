use tokio::net::TcpListener;
use tracing::info;
use tracing_subscriber::EnvFilter;
use valhalla_backend::{app, config::Config, default_state};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "valhalla_backend=info,tower_http=info".into()),
        )
        .init();
    let config = Config::from_env()?;
    let listener = TcpListener::bind(config.address).await?;
    info!("Backend listening on http://{}", listener.local_addr()?);
    axum::serve(listener, app(&config, default_state()?))
        .with_graceful_shutdown(shutdown())
        .await?;
    Ok(())
}

async fn shutdown() {
    let _ = tokio::signal::ctrl_c().await;
}
