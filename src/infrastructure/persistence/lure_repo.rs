use crate::domain::model::Lure;
use crate::domain::repository::LureRepository;
use async_trait::async_trait;
use anyhow::Result;
use std::sync::RwLock;
use tokio::fs;

pub struct FileLureRepository {
    path: String,
    lures: RwLock<Vec<Lure>>,
}

impl FileLureRepository {
    pub async fn new(path: String) -> Result<Self> {
        let repo = Self {
            path: path.clone(),
            lures: RwLock::new(Vec::new()),
        };
        repo.reload().await?;
        Ok(repo)
    }

    async fn reload(&self) -> Result<()> {
        if !fs::try_exists(&self.path).await? {
            return Ok(());
        }

        let content = fs::read_to_string(&self.path).await?;
        let lures: Vec<Lure> = serde_json::from_str(&content).unwrap_or_default();
        
        let mut guard = self.lures.write().unwrap();
        *guard = lures;
        Ok(())
    }

    async fn persist(&self) -> Result<()> {
        let content = {
            let guard = self.lures.read().unwrap();
            serde_json::to_string_pretty(&*guard)?
        };
        fs::write(&self.path, content).await?;
        Ok(())
    }
}

#[async_trait]
impl LureRepository for FileLureRepository {
    async fn save(&self, lure: &Lure) -> Result<()> {
        {
            let mut guard = self.lures.write().unwrap();
            // Check if exists update, or insert
            if let Some(pos) = guard.iter().position(|l| l.id == lure.id) {
                guard[pos] = lure.clone();
            } else {
                guard.push(lure.clone());
            }
        }
        self.persist().await
    }

    async fn find_by_id(&self, id: &str) -> Result<Option<Lure>> {
        let guard = self.lures.read().unwrap();
        Ok(guard.iter().find(|l| l.id == id).cloned())
    }

    async fn find_by_path(&self, path: &str) -> Result<Option<Lure>> {
        let guard = self.lures.read().unwrap();
        // Check both exact path or if the path starts with the lure path (custom logic usually exact)
        // Evilginx matches exact lure path for entry.
        Ok(guard.iter().find(|l| l.path == path || path.ends_with(&l.path)).cloned())
    }

    async fn list_all(&self) -> Result<Vec<Lure>> {
        let guard = self.lures.read().unwrap();
        Ok(guard.clone())
    }
}
