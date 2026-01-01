use anyhow::Result;
use std::io::{self, Write};
use std::sync::Arc;
use crate::application::service::PhishingService;
use tokio::io::{AsyncBufReadExt, BufReader};

pub struct Cli {
    #[allow(dead_code)]
    service: Arc<PhishingService>,
}

impl Cli {
    pub fn new(service: Arc<PhishingService>) -> Self {
        Self { service }
    }

    pub async fn run(&self) -> Result<()> {
        println!("Welcome to Evilginx Rust (Iron Maiden).");
        println!("Commands: sessions, help, quit");
        
        let stdin = tokio::io::stdin();
        let mut reader = BufReader::new(stdin);
        let mut line = String::new();

        loop {
            print!("evilginx> ");
            io::stdout().flush()?;
            
            line.clear();
            let bytes = reader.read_line(&mut line).await?;
            if bytes == 0 { break; } // EOF

            let parts: Vec<&str> = line.trim().split_whitespace().collect();
            if parts.is_empty() {
                continue;
            }
            let cmd = parts[0];

            match cmd {
                "sessions" => {
                    println!("Active Sessions: (Not implemented in repo yet)");
                    // In real impl, service.list_sessions()
                },
                "lures" => {
                    match parts.get(1).map(|s| *s) {
                         Some("create") => {
                             // lures create <phishlet> <hostname> <path> <redirect>
                             if parts.len() < 6 { // Adjusted to 6 for 4 args + "lures" + "create"
                                 println!("Usage: lures create <phishlet> <hostname> <path> <redirect_url>");
                             } else {
                                 match self.service.create_lure(
                                     parts[2].to_string(),
                                     parts[3].to_string(),
                                     parts[4].to_string(),
                                     parts[5].to_string()
                                 ).await {
                                     Ok(l) => println!("Lure created: {} -> {:?}", l.id, l),
                                     Err(e) => eprintln!("Failed to create lure: {}", e),
                                 }
                             }
                         },
                         Some("list") => {
                             match self.service.list_lures().await {
                                 Ok(lures) => {
                                     println!("--- Lures ---");
                                     for l in lures {
                                         println!("ID: {}, Phishlet: {}, Path: {}", l.id, l.phishlet_name, l.path);
                                     }
                                 },
                                 Err(e) => eprintln!("Error listing lures: {}", e),
                             }
                         },
                         _ => println!("Unknown lure command. Try: create, list"),
                    }
                },
                "help" => {
                    println!("Available commands:");
                    println!("  sessions - List active sessions");
                    println!("  lures    - Manage lures (create, list)");
                    println!("  quit     - Exit");
                },
                "quit" | "exit" => {
                    println!("Exiting...");
                    break;
                },
                "" => {},
                _ => println!("Unknown command: {}", cmd),
            }
        }
        Ok(())
    }
}
