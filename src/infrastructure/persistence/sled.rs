use async_trait::async_trait;
use crate::domain::model::Session;
use crate::domain::repository::SessionRepository;
use crate::infrastructure::crypto::CryptoService;
use anyhow::{Context, Result};
use sled::Db;

pub struct SledSessionRepository {
    db: Db,
    key: [u8; 32],
}

impl SledSessionRepository {
    pub fn new(path: &str, key: [u8; 32]) -> Result<Self> {
        let db = sled::open(path).context("Failed to open Sled DB")?;
        Ok(Self { db, key })
    }
}

#[async_trait]
impl SessionRepository for SledSessionRepository {
    async fn save(&self, session: &Session) -> Result<()> {
        let key = session.id.as_bytes();
        let value = serde_json::to_vec(session)?;
        
        // Encrypt value
        let encrypted_value = CryptoService::encrypt(&value, &self.key)?;
        
        self.db.insert(key, encrypted_value)?;
        self.db.flush_async().await?;
        Ok(())
    }

    async fn find_by_id(&self, id: &str) -> Result<Option<Session>> {
        match self.db.get(id)? {
            Some(ivec) => {
                // Decrypt value
                let plaintext = CryptoService::decrypt(&ivec, &self.key).context("Decryption failed")?;
                let session: Session = serde_json::from_slice(&plaintext)?;
                Ok(Some(session))
            },
            None => Ok(None),
        }
    }

    async fn delete(&self, id: &str) -> Result<()> {
        self.db.remove(id)?;
        self.db.flush_async().await?;
        Ok(())
    }

    async fn list_all(&self) -> Result<Vec<Session>> {
        let mut sessions = Vec::new();
        for item in self.db.iter() {
            let (_, value) = item?;
            // Decrypt each item
            if let Ok(plaintext) = CryptoService::decrypt(&value, &self.key) {
                if let Ok(session) = serde_json::from_slice::<Session>(&plaintext) {
                    sessions.push(session);
                }
            } else {
                // Determine behavior on decryption failure (skip? log?)
                eprintln!("Warning: Failed to decrypt a session record. Key mismatch or corruption.");
            }
        }
        Ok(sessions)
    }
}
