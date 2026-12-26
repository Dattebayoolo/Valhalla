use std::{env, net::SocketAddr, path::PathBuf};

#[derive(Clone, Debug)]
pub struct Config {
    pub address: SocketAddr,
    pub static_dir: Option<PathBuf>,
}

impl Config {
    pub fn from_env() -> Result<Self, Box<dyn std::error::Error>> {
        let host = env::var("BACKEND_HOST").unwrap_or_else(|_| "127.0.0.1".into());
        let port: u16 = env::var("BACKEND_PORT")
            .unwrap_or_else(|_| "3001".into())
            .parse()?;
        let address = format!("{host}:{port}").parse()?;
        let static_dir = env::var_os("BACKEND_STATIC_DIR").map(PathBuf::from);
        Ok(Self {
            address,
            static_dir,
        })
    }
}
