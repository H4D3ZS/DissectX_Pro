#![cfg(test)]
use std::sync::Arc;
use tokio::sync::Mutex as TokioMutex;
use anyhow::Result;
use crate::domain::model::{Session, Phishlet, Lure, ProxyHost, LoginConfig};

use crate::domain::repository::{SessionRepository, PhishletRepository, LureRepository, BlacklistRepository};
use crate::application::defense::DefenseService;
use crate::application::notification::NotificationService;
use crate::infrastructure::intelligence::maxmind::GeoIpService;
use async_trait::async_trait;

pub struct MockSessionRepo {
    pub sessions: TokioMutex<Vec<Session>>,
}

#[async_trait]
impl SessionRepository for MockSessionRepo {
    async fn save(&self, session: &Session) -> Result<()> {
        let mut sessions = self.sessions.lock().await;
        sessions.push(session.clone());
        Ok(())
    }
    async fn find_by_id(&self, _id: &str) -> Result<Option<Session>> { Ok(None) }
    async fn list_all(&self) -> Result<Vec<Session>> { 
        let sessions = self.sessions.lock().await;
        Ok(sessions.clone())
    }
    async fn delete(&self, _id: &str) -> Result<()> { Ok(()) }
}

pub struct MockPhishletRepo;

#[async_trait]
impl PhishletRepository for MockPhishletRepo {
    async fn find_by_name(&self, _name: &str) -> Result<Option<Phishlet>> { 
         Ok(Some(Phishlet {
             name: "google".to_string(),
             proxy_hosts: vec![
                    ProxyHost {
                        phish_sub: "accounts".to_string(),
                        orig_sub: "accounts".to_string(),
                        domain: "google.com".to_string(),
                        session: true,
                        is_landing: true,
                    },
                     ProxyHost {
                         phish_sub: "www".to_string(),
                         orig_sub: "www".to_string(),
                         domain: "google.com".to_string(),
                         session: false,
                         is_landing: false,
                    }
                ],
                login: LoginConfig { domain: "google.com".to_string(), path: "/login".to_string() },
                js_inject: vec![],
                cookie_auth_tokens: std::collections::HashMap::new(),
                body_auth_tokens: std::collections::HashMap::new(),
                credentials: None,
                botguard: None,
                phantom: None,
            }))
    }
    async fn list_all(&self) -> Result<Vec<Phishlet>> { 
         self.find_by_name("google").await.map(|p| vec![p.unwrap()])
    }
    async fn save(&self, _phishlet: Phishlet) -> Result<()> { Ok(()) }
}

pub struct SelectiveBlacklistRepo {
    pub blocked_ip: String,
}

#[async_trait]
impl BlacklistRepository for SelectiveBlacklistRepo {
     async fn is_blocked(&self, ip: &str) -> Result<bool> { Ok(ip == self.blocked_ip) }
     async fn add(&self, _ip: &str) -> Result<()> { Ok(()) }
     async fn reload(&self) -> Result<()> { Ok(()) }
}

pub struct MockBlacklistRepo;

#[async_trait]
impl BlacklistRepository for MockBlacklistRepo {
    async fn is_blocked(&self, ip: &str) -> Result<bool> { Ok(ip == "1.2.3.4") }
    async fn add(&self, _ip: &str) -> Result<()> { Ok(()) }
    async fn reload(&self) -> Result<()> { Ok(()) }
}

pub struct BlockedBlacklistRepo;

#[async_trait]
impl BlacklistRepository for BlockedBlacklistRepo {
    async fn is_blocked(&self, _ip: &str) -> Result<bool> { Ok(true) }
    async fn add(&self, _ip: &str) -> Result<()> { Ok(()) }
    async fn reload(&self) -> Result<()> { Ok(()) }
}

pub struct MockLureRepo;

#[async_trait]
impl LureRepository for MockLureRepo {
    async fn save(&self, _lure: &Lure) -> Result<()> { Ok(()) }
    async fn find_by_id(&self, _id: &str) -> Result<Option<Lure>> { Ok(None) }
    async fn find_by_path(&self, path: &str) -> Result<Option<Lure>> {
         if path == "/test-lure" {
             Ok(Some(Lure::new("123".to_string(), "test".to_string(), "evil.com".to_string(), "/test-lure".to_string(), "/".to_string())))
         } else {
             Ok(None)
         }
    }
    async fn list_all(&self) -> Result<Vec<Lure>> { Ok(vec![]) }
}

pub fn create_test_defense_service(blocked: bool) -> Arc<DefenseService> {
     let blacklist_repo: Arc<dyn BlacklistRepository> = if blocked {
         Arc::new(BlockedBlacklistRepo)
     } else {
         Arc::new(MockBlacklistRepo)
     };
     let geoip = Arc::new(GeoIpService::new("invalid.mmdb", "invalid.mmdb"));
     Arc::new(DefenseService::new(blacklist_repo, geoip))
}

pub fn create_mock_notification_service() -> Arc<NotificationService> {
    Arc::new(NotificationService::new(vec![]))
}
