use anyhow::Result;
use wreq as reqwest;
use reqwest::Client;
use std::env;
use std::fs;
use std::path::Path;
use tokio::io::AsyncWriteExt;
use std::time::{SystemTime, UNIX_EPOCH};

#[allow(dead_code)]
pub struct ValkyrieService {
    api_key: String,
    base_url: String,
    output_dir: String,
    client: Client,
}

impl ValkyrieService {
    pub fn new(output_dir: &Path) -> Self {
        let api_key = env::var("ELEVENLABS_API_KEY").unwrap_or_default();
        Self {
            api_key,
            base_url: "https://api.elevenlabs.io/v1".to_string(),
            output_dir: output_dir.to_string_lossy().to_string(),
            client: Client::new(),
        }
    }

    /// Helper to ensure directory exists
    fn ensure_dir(&self) -> Result<()> {
        if !Path::new(&self.output_dir).exists() {
            fs::create_dir_all(&self.output_dir)?;
        }
        Ok(())
    }

    /// Generates speech from text using ElevenLabs (if key present) or fails over.
    /// Note: GoogleTTS (gTTS) in Rust requires external crates or calling python.
    /// For now, we will focus on ElevenLabs or a placeholder dummy.
    pub async fn generate_speech(&self, text: &str, voice_id: &str) -> Result<String> {
        self.ensure_dir()?;
        let timestamp = SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs();
        let filename = format!("valkyrie_{}.mp3", timestamp);
        let filepath = Path::new(&self.output_dir).join(&filename);

        if self.api_key.is_empty() {
             // Fallback to Google Translate TTS (Free & High Quality for short snippets)
             let url = format!("https://translate.google.com/translate_tts?ie=UTF-8&q={}&tl=en&client=tw-ob", urlencoding::encode(text));
             let res = self.client.get(&url)
                 .header("User-Agent", "Mozilla/5.0")
                 .send()
                 .await?;
                 
             if res.status().is_success() {
                 let bytes = res.bytes().await?;
                 let mut file = tokio::fs::File::create(&filepath).await?;
                 file.write_all(&bytes).await?;
                 return Ok(format!("/audio/{}", filename));
             } else {
                 return Err(anyhow::anyhow!("gTTS Fallback Failed: {}", res.status()));
             }
        }

        let url = format!("{}/text-to-speech/{}", self.base_url, voice_id);
        let body = serde_json::json!({
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.5
            }
        });

        let res = self.client.post(&url)
            .header("xi-api-key", &self.api_key)
            .json(&body)
            .send()
            .await?;

        if res.status().is_success() {
            let bytes = res.bytes().await?;
            let mut file = tokio::fs::File::create(&filepath).await?;
            file.write_all(&bytes).await?;
            Ok(format!("/audio/{}", filename))
        } else {
            Err(anyhow::anyhow!("ElevenLabs API Error: {}", res.status()))
        }
    }
}
