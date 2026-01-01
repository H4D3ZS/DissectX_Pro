use crate::domain::repository::BlacklistRepository;
use async_trait::async_trait;
use anyhow::Result;
use std::collections::HashSet;
use std::sync::RwLock;
use tokio::fs::{File, OpenOptions};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};

pub struct FileBlacklistRepository {
    path: String,
    ips: RwLock<HashSet<String>>,
}

impl FileBlacklistRepository {
    pub async fn new(path: String) -> Result<Self> {
        let repo = Self {
            path: path.clone(),
            ips: RwLock::new(HashSet::new()),
        };
        repo.reload().await?;
        Ok(repo)
    }
}

#[async_trait]
impl BlacklistRepository for FileBlacklistRepository {
    async fn is_blocked(&self, ip: &str) -> Result<bool> {
        let ips = self.ips.read().unwrap();
        Ok(ips.contains(ip))
    }

    async fn add(&self, ip: &str) -> Result<()> {
        // 1. Update Memory
        {
            let mut ips = self.ips.write().unwrap();
            if ips.contains(ip) {
                return Ok(());
            }
            ips.insert(ip.to_string());
        }

        // 2. Append to File
        let mut file = OpenOptions::new()
            .create(true)
            .append(true)
            .open(&self.path)
            .await?;
        
        file.write_all(format!("{}\n", ip).as_bytes()).await?;
        Ok(())
    }

    async fn reload(&self) -> Result<()> {
        let file = match File::open(&self.path).await {
            Ok(f) => f,
            Err(_) => {
                // If file doesn't exist, just clear memory (create empty)
                let mut ips = self.ips.write().unwrap();
                ips.clear();
                return Ok(());
            }
        };

        let reader = BufReader::new(file);
        let mut lines = reader.lines();
        let mut new_set = HashSet::new();

        while let Some(line) = lines.next_line().await? {
            let trimmed = line.trim();
            if !trimmed.is_empty() && !trimmed.starts_with('#') {
                new_set.insert(trimmed.to_string());
            }
        }

        let mut ips = self.ips.write().unwrap();
        *ips = new_set;
        Ok(())
    }
}
