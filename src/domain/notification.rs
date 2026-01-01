use async_trait::async_trait;
use anyhow::Result;

#[derive(Debug, Clone)]
pub enum NotificationLevel {
    #[allow(dead_code)]
    Info,
    Success,
    #[allow(dead_code)]
    Warning,
    #[allow(dead_code)]
    Error,
}

#[derive(Debug, Clone)]
pub struct Notification {
    pub message: String,
    pub level: NotificationLevel,
    pub source: String,
}

#[async_trait]
pub trait Notifier: Send + Sync {
    async fn send(&self, notification: &Notification) -> Result<()>;
    fn name(&self) -> &str;
}
