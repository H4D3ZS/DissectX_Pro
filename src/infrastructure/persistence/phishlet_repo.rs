use async_trait::async_trait;
use crate::domain::model::Phishlet;
use crate::domain::repository::PhishletRepository;
use crate::infrastructure::parser::yaml::YamlPhishletParser;
use anyhow::{Result, Context};
use std::collections::HashMap;
use std::sync::RwLock;
use tokio::fs;

pub struct FilePhishletRepository {
    phishlets: RwLock<HashMap<String, Phishlet>>,
    path: String,
}

impl FilePhishletRepository {
    pub async fn new(path: &str) -> Result<Self> {
        let repo = Self {
            phishlets: RwLock::new(HashMap::new()),
            path: path.to_string(),
        };
        repo.reload().await?;
        Ok(repo)
    }

    pub async fn reload(&self) -> Result<()> {
        let mut map = HashMap::new();
        let mut entries = fs::read_dir(&self.path).await.context("Failed to read phishlets dir")?;

        while let Ok(Some(entry)) = entries.next_entry().await {
            let path = entry.path();
            if path.extension().map_or(false, |ext| ext == "yaml" || ext == "yml") {
                match YamlPhishletParser::parse(&path).await {
                    Ok(phishlet) => {
                        println!("Loaded phishlet: {}", phishlet.name);
                        map.insert(phishlet.name.clone(), phishlet);
                    },
                    Err(e) => eprintln!("Failed to parse {:?}: {}", path, e),
                }
            }
        }
        
        let mut lock = self.phishlets.write().unwrap();
        *lock = map;
        Ok(())
    }
}

#[async_trait]
impl PhishletRepository for FilePhishletRepository {
    async fn find_by_name(&self, name: &str) -> Result<Option<Phishlet>> {
        let lock = self.phishlets.read().unwrap();
        Ok(lock.get(name).cloned())
    }

    async fn list_all(&self) -> Result<Vec<Phishlet>> {
        let lock = self.phishlets.read().unwrap();
        Ok(lock.values().cloned().collect())
    }

    async fn save(&self, phishlet: Phishlet) -> Result<()> {
        let mut lock = self.phishlets.write().unwrap();
        lock.insert(phishlet.name.clone(), phishlet);
        // Note: This does not persist to disk, so it's ephemeral until restart.
        // To support persistence, we'd need a serializer.
        Ok(())
    }
}
