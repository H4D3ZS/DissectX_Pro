use crate::domain::notification::{Notifier, Notification, NotificationLevel};
use async_trait::async_trait;
use anyhow::Result;
use wreq as reqwest;
use reqwest::Client;
use serde_json::json;

pub struct SlackNotifier {
    webhook_url: String,
    client: Client,
}

impl SlackNotifier {
    pub fn new(webhook_url: String) -> Self {
        Self {
            webhook_url,
            client: Client::new(),
        }
    }
}

#[async_trait]
impl Notifier for SlackNotifier {
    fn name(&self) -> &str {
        "Slack"
    }

    async fn send(&self, notification: &Notification) -> Result<()> {
        let emoji = match notification.level {
            NotificationLevel::Info => ":information_source:",
            NotificationLevel::Success => ":white_check_mark:",
            NotificationLevel::Warning => ":warning:",
            NotificationLevel::Error => ":rotating_light:",
        };

        let text = format!("{} *[{}]* {}", emoji, notification.source, notification.message);

        let payload = json!({
            "text": text
        });

        self.client.post(&self.webhook_url)
            .json(&payload)
            .send()
            .await?;

        Ok(())
    }
}
