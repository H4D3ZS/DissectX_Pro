use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum SessionState {
    New,
    Authenticated,
    Captured,
    Finished,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CookieToken {
    pub name: String,
    pub value: String,
    pub path: String,
    pub http_only: bool,
}

use crate::domain::types::Fingerprint;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Session {
    pub id: String,
    pub phishlet_name: String,
    pub state: SessionState,
    pub username: Option<String>,
    pub password: Option<String>,
    pub custom: HashMap<String, String>,
    pub params: HashMap<String, String>,
    pub body_tokens: HashMap<String, String>,
    pub http_tokens: HashMap<String, String>,
    pub cookie_tokens: HashMap<String, HashMap<String, CookieToken>>, // domain -> name -> token
    pub redirect_url: String,
    pub is_done: bool,
    pub remote_addr: String,
    pub user_agent: String,
    pub fingerprint: Option<Fingerprint>, // [NEW] Telemetry Spoofing
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

impl Session {
    pub fn new(phishlet_name: String, remote_addr: String, user_agent: String, fingerprint: Option<Fingerprint>) -> Self {
        Self {
            id: Uuid::new_v4().to_string(),
            phishlet_name,
            state: SessionState::New,
            username: None,
            password: None,
            custom: HashMap::new(),
            params: HashMap::new(),
            body_tokens: HashMap::new(),
            http_tokens: HashMap::new(),
            cookie_tokens: HashMap::new(),
            redirect_url: String::new(),
            is_done: false,
            remote_addr,
            user_agent,
            fingerprint,
            created_at: Utc::now(),
            updated_at: Utc::now(),
        }
    }

    pub fn set_state(&mut self, state: SessionState) {
        self.state = state;
        self.updated_at = Utc::now();
    }

    pub fn add_cookie(&mut self, domain: String, cookie: CookieToken) {
        self.cookie_tokens
            .entry(domain)
            .or_insert_with(HashMap::new)
            .insert(cookie.name.clone(), cookie);
        self.updated_at = Utc::now();
    }
}

// --- Domain Models (Compiled) ---

#[derive(Debug, Clone)]
pub struct Phishlet {
    pub name: String,
    pub proxy_hosts: Vec<ProxyHost>,
    pub login: LoginConfig,
    pub js_inject: Vec<JsInject>,
    
    // Compiled Capture Rules
    pub cookie_auth_tokens: HashMap<String, Vec<regex::Regex>>, // domain -> [key_regex]
    pub body_auth_tokens: HashMap<String, BodyAuthToken>, // domain -> token
    pub credentials: Option<Credentials>,
    pub botguard: Option<BotguardConfig>,
    pub phantom: Option<PhantomConfig>,
}


#[derive(Debug, Clone)]
pub struct BodyAuthToken {
    pub name: String,
    pub search: regex::Regex,
}

#[derive(Debug, Clone)]
pub struct Credentials {
    pub username: CredentialField,
    pub password: CredentialField,
    pub custom: Vec<CredentialField>,
}

#[derive(Debug, Clone)]
pub struct CredentialField {
    pub key: regex::Regex,
    pub search: regex::Regex,
    pub field_type: String,
}

// --- DTOs (YAML Serialization) ---

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PhishletConfig {
    pub name: String,
    pub author: String,
    pub min_ver: String,
    pub proxy_hosts: Vec<ProxyHost>,
    pub login: LoginConfig,
    pub js_inject: Vec<JsInject>,
    
    #[serde(default)]
    pub auth_tokens: Vec<AuthTokenConfig>,
    #[serde(default)]
    pub credentials: Option<CredentialsConfig>,

    pub botguard: Option<BotguardConfig>,
    pub phantom: Option<PhantomConfig>,
}

#[derive(Debug, Clone, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct PhantomConfig {
    pub enabled: bool,
    pub turbo_mode: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthTokenConfig {
    pub domain: String,
    #[serde(default)]
    pub keys: Vec<String>,
    #[serde(default = "default_token_type")]
    pub r#type: String,
    pub name: Option<String>,
    pub search: Option<String>,
}

fn default_token_type() -> String { "cookie".to_string() }

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BotguardConfig {
    pub enabled: bool,
    pub site_key: String,
    pub secret_key: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CredentialsConfig {
    pub username: CredentialFieldConfig,
    pub password: CredentialFieldConfig,
    #[serde(default)]
    pub custom: Vec<CredentialFieldConfig>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CredentialFieldConfig {
    pub key: String,
    pub search: String,
    pub r#type: String,
}

// Re-export common structs that don't need compilation
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProxyHost {
    pub phish_sub: String,
    pub orig_sub: String,
    pub domain: String,
    pub session: bool,
    pub is_landing: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoginConfig {
    pub domain: String,
    pub path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct JsInject {
    pub trigger_domains: Vec<String>,
    pub trigger_paths: Vec<String>,
    pub trigger_params: Vec<String>,
    pub script: String,
}
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Lure {
    pub id: String,
    pub phishlet_name: String,
    pub hostname: String,
    pub path: String,
    pub redirect_url: String,
    pub created_at: DateTime<Utc>,
}

impl Lure {
    pub fn new(id: String, phishlet_name: String, hostname: String, path: String, redirect_url: String) -> Self {
        Self {
            id,
            phishlet_name,
            hostname,
            path,
            redirect_url,
            created_at: Utc::now(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_session_new_state() {
        let session = Session::new("test".to_string(), "127.0.0.1".to_string(), "Mozilla".to_string(), None);
        assert_eq!(session.state, SessionState::New);
        assert!(!session.is_done);
        assert!(session.username.is_none());
    }

    #[test]
    fn test_session_state_transition() {
        let mut session = Session::new("test".to_string(), "127.0.0.1".to_string(), "Mozilla".to_string(), None);
        session.set_state(SessionState::Authenticated);
        assert_eq!(session.state, SessionState::Authenticated);
        
        let old_update = session.updated_at;
        // Small sleep not needed, just check if it changes or stays valid
        session.set_state(SessionState::Captured);
        assert_eq!(session.state, SessionState::Captured);
        assert!(session.updated_at >= old_update);
    }

    #[test]
    fn test_cookie_token_addition() {
        let mut session = Session::new("test".to_string(), "127.0.0.1".to_string(), "Mozilla".to_string(), None);
        let cookie = CookieToken {
            name: "session_id".to_string(),
            value: "12345".to_string(),
            path: "/".to_string(),
            http_only: true,
        };
        session.add_cookie("example.com".to_string(), cookie);
        
        let domain_cookies = session.cookie_tokens.get("example.com").unwrap();
        let token = domain_cookies.get("session_id").unwrap();
        assert_eq!(token.value, "12345");
        assert!(token.http_only);
    }
}
