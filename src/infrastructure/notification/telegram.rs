use crate::domain::notification::{Notifier, Notification, NotificationLevel};
use async_trait::async_trait;
use anyhow::Result;
use wreq as reqwest;
use reqwest::Client;
use serde_json::json;

pub struct TelegramNotifier {
    bot_token: String,
    chat_id: String,
    client: Client,
}

impl TelegramNotifier {
    pub fn new(bot_token: String, chat_id: String) -> Self {
        Self {
            bot_token,
            chat_id,
            client: Client::new(),
        }
    }
}

#[async_trait]
impl Notifier for TelegramNotifier {
    fn name(&self) -> &str {
        "Telegram"
    }

    async fn send(&self, notification: &Notification) -> Result<()> {
        let icon = match notification.level {
            NotificationLevel::Info => "ℹ️",
            NotificationLevel::Success => "✅",
            NotificationLevel::Warning => "⚠️",
            NotificationLevel::Error => "🚨",
        };

        let text = format!("{} *[{}]*\n{}", icon, notification.source, notification.message);

        let url = format!("https://api.telegram.org/bot{}/sendMessage", self.bot_token);
        
        let payload = json!({
            "chat_id": self.chat_id,
            "text": text,
            "parse_mode": "Markdown"
        });

        self.client.post(&url)
            .json(&payload)
            .send()
            .await?;

        Ok(())
    }
}
