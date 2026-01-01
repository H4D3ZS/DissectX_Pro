use crate::domain::notification::{Notifier, Notification, NotificationLevel};
use std::sync::Arc;


pub struct NotificationService {
    notifiers: Vec<Arc<dyn Notifier>>,
}

impl NotificationService {
    pub fn new(notifiers: Vec<Arc<dyn Notifier>>) -> Self {
        Self { notifiers }
    }

    pub async fn notify(&self, message: &str, level: NotificationLevel, source: &str) {
        let notification = Notification {
            message: message.to_string(),
            level,
            source: source.to_string(),
        };

        for notifier in &self.notifiers {
            if let Err(e) = notifier.send(&notification).await {
                eprintln!("Failed to send notification via {}: {}", notifier.name(), e);
            }
        }
    }
}
