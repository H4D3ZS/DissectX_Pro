use anyhow::Result;
use wreq as reqwest;
use reqwest::Client;
#[cfg(unix)]
use std::process::Command;
use std::time::Duration;
use serde::Deserialize;

#[derive(Deserialize, Clone)]
pub struct SmishingConfig {
    pub provider: String, // "adb" or "twilio"
    pub twilio_sid: Option<String>,
    pub twilio_token: Option<String>,
    pub twilio_sender: Option<String>,
}

pub struct SmishingService {
    client: Client,
}

impl SmishingService {
    pub fn new() -> Self {
        Self {
            client: Client::new(),
        }
    }

    pub async fn send_broadcast(&self, numbers: Vec<String>, message: String, config: SmishingConfig) -> Result<usize> {
        let mut success_count = 0;

        for number in numbers {
            let res = match config.provider.as_str() {
                "adb" => self.send_adb(&number, &message).await,
                "twilio" => self.send_twilio(&number, &message, &config).await,
                _ => Err(anyhow::anyhow!("Unknown provider")),
            };

            if res.is_ok() {
                success_count += 1;
            }
            
            // Throttle
            tokio::time::sleep(Duration::from_millis(500)).await;
        }

        Ok(success_count)
    }

    async fn send_adb(&self, number: &str, message: &str) -> Result<()> {
        #[cfg(unix)]
        {
            // adb shell am start -a android.intent.action.SENDTO -d sms:{phone} --es sms_body {msg}
            // adb shell input keyevent 66
            let status = Command::new("adb")
                .arg("shell")
                .arg("am")
                .arg("start")
                .arg("-a")
                .arg("android.intent.action.SENDTO")
                .arg("-d")
                .arg(format!("sms:{}", number))
                .arg("--es")
                .arg("sms_body")
                .arg(message)
                .status()?;

            if !status.success() {
                return Err(anyhow::anyhow!("ADB command failed"));
            }

            tokio::time::sleep(Duration::from_millis(500)).await;

            let status2 = Command::new("adb")
                .arg("shell")
                .arg("input")
                .arg("keyevent")
                .arg("66") // ENTER
                .status()?;
                
            if !status2.success() {
                return Err(anyhow::anyhow!("ADB input failed"));
            }
            Ok(())
        }
        #[cfg(not(unix))]
        {
            Err(anyhow::anyhow!("ADB only supported on Unix-like systems"))
        }

    }

    async fn send_twilio(&self, number: &str, message: &str, config: &SmishingConfig) -> Result<()> {
        if let (Some(sid), Some(token), Some(sender)) = (&config.twilio_sid, &config.twilio_token, &config.twilio_sender) {
            let url = format!("https://api.twilio.com/2010-04-01/Accounts/{}/Messages.json", sid);
            let params = [
                ("From", sender.as_str()),
                ("To", number),
                ("Body", message),
            ];

            let res = self.client.post(&url)
                .basic_auth(sid, Some(token))
                .form(&params)
                .send()
                .await?;

            if res.status().is_success() {
                Ok(())
            } else {
                Err(anyhow::anyhow!("Twilio Error: {}", res.status()))
            }
        } else {
            Err(anyhow::anyhow!("Missing Twilio Credentials"))
        }
    }
}
