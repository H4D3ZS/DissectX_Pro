use crate::domain::notification::{Notifier, Notification, NotificationLevel};
use async_trait::async_trait;
use anyhow::Result;
use wreq as reqwest;
use reqwest::Client;
use serde_json::json;

pub struct DiscordNotifier {
    webhook_url: String,
    client: Client,
}

impl DiscordNotifier {
    pub fn new(webhook_url: String) -> Self {
        Self {
            webhook_url,
            client: Client::new(),
        }
    }
}

#[async_trait]
impl Notifier for DiscordNotifier {
    fn name(&self) -> &str {
        "Discord"
    }

    async fn send(&self, notification: &Notification) -> Result<()> {
        let color = match notification.level {
            NotificationLevel::Info => 3447003, // Blue
            NotificationLevel::Success => 5763719, // Green
            NotificationLevel::Warning => 16776960, // Yellow
            NotificationLevel::Error => 15548997, // Red
        };

        let payload = json!({
            "embeds": [{
                "title": format!("Evilginx Alert: {}", notification.source),
                "description": notification.message,
                "color": color,
                "footer": {
                    "text": "Evilginx Rust"
                }
            }]
        });

        self.client.post(&self.webhook_url)
            .json(&payload)
            .send()
            .await?;

        Ok(())
    }
}
