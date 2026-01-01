use async_trait::async_trait;
use crate::domain::model::{Session, Phishlet, Lure};
use anyhow::Result;

#[async_trait]
pub trait SessionRepository: Send + Sync {
    async fn save(&self, session: &Session) -> Result<()>;
    async fn find_by_id(&self, id: &str) -> Result<Option<Session>>;
    async fn delete(&self, id: &str) -> Result<()>;
    async fn list_all(&self) -> Result<Vec<Session>>;
}

#[async_trait]
pub trait PhishletRepository: Send + Sync {

    async fn find_by_name(&self, name: &str) -> Result<Option<Phishlet>>;
    async fn list_all(&self) -> Result<Vec<Phishlet>>;
    async fn save(&self, phishlet: Phishlet) -> Result<()>;
}

#[async_trait]
pub trait BlacklistRepository: Send + Sync {
    /// Checks if an IP is blacklisted
    async fn is_blocked(&self, ip: &str) -> Result<bool>;
    /// Adds an IP to the blacklist
    async fn add(&self, ip: &str) -> Result<()>;
    /// Reloads the blacklist from source
    async fn reload(&self) -> Result<()>;
}

#[async_trait]
pub trait LureRepository: Send + Sync {
    async fn save(&self, lure: &Lure) -> Result<()>;
    async fn find_by_id(&self, id: &str) -> Result<Option<Lure>>;
    async fn find_by_path(&self, path: &str) -> Result<Option<Lure>>;
    async fn list_all(&self) -> Result<Vec<Lure>>;
}
