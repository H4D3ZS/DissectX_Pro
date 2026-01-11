use anyhow::{Result, Context};
use lettre::{AsyncTransport, Message};
use lettre::transport::smtp::authentication::Credentials;
use lettre::transport::smtp::AsyncSmtpTransport;
use lettre::Tokio1Executor;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SmtpConfig {
    pub host: String,
    pub port: u16,
    pub username: String,
    pub password: String,
    pub sender_email: String,
    pub sender_name: String,
}

impl Default for SmtpConfig {
    fn default() -> Self {
        Self {
            host: "smtp.example.com".to_string(),
            port: 587,
            username: "".to_string(),
            password: "".to_string(),
            sender_email: "security@example.com".to_string(),
            sender_name: "Security Team".to_string(),
        }
    }
}

#[derive(Clone)]
pub struct MailerService {
    config: Arc<RwLock<SmtpConfig>>,
}

impl MailerService {
    pub fn new() -> Self {
        Self {
            config: Arc::new(RwLock::new(SmtpConfig::default())),
        }
    }

    pub fn update_config(&self, new_config: SmtpConfig) {
        if let Ok(mut lock) = self.config.write() {
            *lock = new_config;
        }
    }
    
    pub fn get_config(&self) -> SmtpConfig {
        self.config.read().unwrap().clone()
    }

    pub async fn send_email(&self, to: &str, subject: &str, body: &str, is_html: bool) -> Result<()> {
        let config = self.get_config();

        // Build Email
        let email = Message::builder()
            .from(format!("{} <{}>", config.sender_name, config.sender_email).parse()?)
            .to(to.parse()?)
            .subject(subject)
            .header(lettre::message::header::ContentType::parse(
                if is_html { "text/html; charset=utf-8" } else { "text/plain; charset=utf-8" }
            )?);
            
        let email = email.body(body.to_string())?;

        // Build Transport
        // Determine encryption? Implicit TLS usually for 465, StartTLS for 587.
        // Simplified logic: If port 465, use wrapper? Lettre handles details via builder.
        // We'll use starttls_relay for broad compatibility or relay(host) which detects.
        
        let creds = Credentials::new(config.username.clone(), config.password.clone());

        // Using simple builder - in production, might need more tls control
        let mailer: AsyncSmtpTransport<Tokio1Executor> = AsyncSmtpTransport::<Tokio1Executor>::relay(&config.host)
            .context("Invalid SMTP Host")?
            .credentials(creds)
            .port(config.port)
            .build();

        // Send
        match mailer.send(email).await {
            Ok(_) => {
                tracing::info!("Email sent to {}", to);
                Ok(())
            },
            Err(e) => {
                tracing::error!("Failed to send email: {}", e);
                Err(anyhow::anyhow!("SMTP Error: {}", e))
            }
        }
    }
}
