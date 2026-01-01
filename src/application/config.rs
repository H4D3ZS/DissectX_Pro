use std::sync::{Arc, Mutex};
use crate::domain::types::Fingerprint;

pub struct ConfigService {
    active_fingerprint: Arc<Mutex<Option<Fingerprint>>>,
}

impl ConfigService {
    pub fn new() -> Self {
        Self {
            active_fingerprint: Arc::new(Mutex::new(None)),
        }
    }

    pub fn set_fingerprint(&self, fp: Fingerprint) {
        let mut lock = self.active_fingerprint.lock().unwrap();
        *lock = Some(fp);
    }

    pub fn get_fingerprint(&self) -> Option<Fingerprint> {
        self.active_fingerprint.lock().unwrap().clone()
    }
}
