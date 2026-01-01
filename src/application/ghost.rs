use anyhow::Result;
use std::path::PathBuf;
// use std::sync::Arc;
// use tokio::sync::Mutex;
// use std::time::{SystemTime, UNIX_EPOCH};

#[derive(serde::Serialize, serde::Deserialize, Clone, Debug)]
pub struct GhostEvent {
    pub r: serde_json::Value, // Raw rrweb event
    pub ts: u64,              // timestamp
}

#[derive(serde::Serialize, serde::Deserialize, Clone, Debug)]
pub struct GhostSessionPayload {
    pub s: String, // session_id
    pub e: Vec<GhostEvent>, // events
}

pub struct GhostService {
    storage_path: PathBuf,
    // In-memory buffer for active sessions (optional, for real-time streaming)
    // For now, checks file I/O directly or appends to log.
}

impl GhostService {
    pub fn new(storage_path: PathBuf) -> Self {
        if !storage_path.exists() {
            let _ = std::fs::create_dir_all(&storage_path);
        }
        Self { storage_path }
    }

    pub async fn handle_stream(&self, payload: GhostSessionPayload) -> Result<()> {
        let filename = format!("{}.ghost", payload.s);
        let filepath = self.storage_path.join(filename);

        // Convert events to binary JSON
        let data = serde_json::to_vec(&payload.e)?;
        
        // Compress using zlib (flate2)
        use flate2::write::ZlibEncoder;
        use flate2::Compression;
        use std::io::Write;
        
        let mut encoder = ZlibEncoder::new(Vec::new(), Compression::default());
        encoder.write_all(&data)?;
        let compressed = encoder.finish()?;

        // Write with 4-byte length prefix for framing in .ghost file
        use tokio::io::AsyncWriteExt;
        let mut file = tokio::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(filepath)
            .await?;
            
        file.write_u32(compressed.len() as u32).await?;
        file.write_all(&compressed).await?;
        Ok(())
    }
}
