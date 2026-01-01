use anyhow::Result;
use std::collections::HashMap;
use std::sync::{Arc, RwLock};
use std::path::PathBuf;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Campaign {
    pub subdomain: String,
    pub domain_pool: Vec<String>, // List of domains for rotation
    pub current_domain_idx: usize,
    pub lure_path: String,
    pub target: String,
    pub status: String,
    pub created_at: u64,
    // Quantum Cloaking
    pub allowed_countries: Vec<String>,
    pub operating_hours: Option<(u8, u8)>,
}

pub struct HydraService {
    campaigns: Arc<RwLock<HashMap<String, Campaign>>>,
    storage_path: PathBuf,
}

impl HydraService {
    pub fn new(storage_dir: PathBuf) -> Result<Self> {
        let storage_path = storage_dir.join("campaign_registry.json");
        let campaigns = if storage_path.exists() {
             let data = std::fs::read_to_string(&storage_path)?;
             serde_json::from_str(&data)?
        } else {
             HashMap::new()
        };

        Ok(Self {
            campaigns: Arc::new(RwLock::new(campaigns)),
            storage_path,
        })
    }

    fn save(&self) -> Result<()> {
        let data = serde_json::to_string_pretty(&*self.campaigns.read().unwrap())?;
        std::fs::write(&self.storage_path, data)?;
        Ok(())
    }

    pub fn register_campaign(&self, subdomain: String, target: String, lure_path: String, domain_pool: Vec<String>, allowed_countries: Vec<String>, operating_hours: Option<(u8, u8)>) -> Result<()> {
        let campaign = Campaign {
            subdomain: subdomain.clone(),
            domain_pool,
            current_domain_idx: 0,
            lure_path,
            target,
            status: "active".to_string(),
            created_at: std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH)?.as_secs(),
            allowed_countries,
            operating_hours,
        };

        {
            let mut guard = self.campaigns.write().unwrap();
            guard.insert(subdomain, campaign);
        }
        self.save()?;
        Ok(())
    }

    pub fn resolve_campaign(&self, hostname: &str) -> Option<Campaign> {
        // hostname: "subdomain.domain.com"
        // naive check: grab first part
        let parts: Vec<&str> = hostname.split('.').collect();
        if parts.is_empty() { return None; }
        
        let subdomain = parts[0];
        let guard = self.campaigns.read().unwrap();
        guard.get(subdomain).cloned()
    }

    #[allow(dead_code)]
    pub fn list_campaigns(&self) -> Vec<Campaign> {
        let guard = self.campaigns.read().unwrap();
        guard.values().cloned().collect()
    }
}
