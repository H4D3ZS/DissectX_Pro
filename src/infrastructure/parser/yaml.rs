use crate::domain::model::{Phishlet, PhishletConfig, Credentials, CredentialField, BodyAuthToken};
use anyhow::{Context, Result};
use std::path::Path;
use tokio::fs;
use std::collections::HashMap;
use regex::Regex;

pub struct YamlPhishletParser;

impl YamlPhishletParser {
    pub async fn parse<P: AsRef<Path>>(path: P) -> Result<Phishlet> {
        let content = fs::read_to_string(path).await.context("Failed to read phishlet file")?;
        let config: PhishletConfig = serde_yaml::from_str(&content).context("Failed to parse YAML")?;
        
        // Compile Domain Model
        let mut cookie_auth_tokens = HashMap::new();
        let mut body_auth_tokens = HashMap::new();
        
        for token in config.auth_tokens {
            if token.r#type == "cookie" {
                let mut rules = Vec::new();
                for k in token.keys {
                    rules.push(Regex::new(&k).context("Failed to compile cookie regex")?);
                }
                cookie_auth_tokens.insert(token.domain, rules);
            } else if token.r#type == "body" {
                if let (Some(name), Some(search)) = (token.name, token.search) {
                     let search_re = Regex::new(&search).context("Failed to compile body regex")?;
                     body_auth_tokens.insert(token.domain, BodyAuthToken { name, search: search_re });
                }
            }
        }
        
        let credentials = if let Some(creds) = config.credentials {
            Some(Credentials {
                username: CredentialField {
                    key: Regex::new(&creds.username.key)?,
                    search: Regex::new(&creds.username.search)?,
                    field_type: creds.username.r#type,
                },
                password: CredentialField {
                    key: Regex::new(&creds.password.key)?,
                    search: Regex::new(&creds.password.search)?,
                    field_type: creds.password.r#type,
                },
                custom: vec![], // Custom fields TBD
            })
        } else {
            None
        };

        Ok(Phishlet {
            name: config.name,
            proxy_hosts: config.proxy_hosts,
            login: config.login,
            js_inject: config.js_inject,
            cookie_auth_tokens,
            body_auth_tokens,
            credentials,
            botguard: config.botguard,
            phantom: config.phantom,
        })
    }
}

