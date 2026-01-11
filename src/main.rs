mod domain;
mod application;
mod infrastructure;
mod interfaces;

use std::sync::Arc;
use crate::application::service::PhishingService;
use crate::infrastructure::persistence::sled::SledSessionRepository;
use crate::interfaces::http_proxy::HttpProxy;
use std::env;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // 0. Load Environment
    dotenv::dotenv().ok();

    // 1. Initialize Logging
    tracing_subscriber::fmt::init();

    // 2. Initialize Infrastructure
    // --- Crypto Key Management ---
    let key_hex = env::var("EVILGINX_MASTER_KEY").or_else(|_| {
        if let Ok(content) = std::fs::read_to_string(".master.key") {
             Ok::<String, anyhow::Error>(content.trim().to_string())
        } else {
             // Generate new key
             use rand::RngCore;
             let mut key = [0u8; 32];
             rand::thread_rng().fill_bytes(&mut key);
             let hex_key = hex::encode(key);
             if let Err(e) = std::fs::write(".master.key", &hex_key) {
                 eprintln!("Warning: Failed to persist .master.key: {}", e);
             } else {
                 println!("Generated new Master Key and saved to .master.key");
             }
             Ok::<String, anyhow::Error>(hex_key)
        }
    }).expect("Failed to load or generate Master Key");

    let mut key_bytes = [0u8; 32];
    hex::decode_to_slice(&key_hex, &mut key_bytes).expect("Invalid Master Key Hex");
    
    let db_path = "evilginx_db";
    let session_repo = Arc::new(SledSessionRepository::new(db_path, key_bytes).expect("Failed to initialize SledSessionRepository"));
    
    let phishlets_path = env::var("PHISHLETS_DIR").unwrap_or_else(|_| "phishlets".to_string());
    // Ensure dir exists
    tokio::fs::create_dir_all(&phishlets_path).await.expect("Failed to create phishlets directory");
    
    use crate::infrastructure::persistence::phishlet_repo::FilePhishletRepository;
    use crate::domain::repository::PhishletRepository;
    let phishlet_repo: Arc<dyn PhishletRepository> = Arc::new(FilePhishletRepository::new(&phishlets_path).await.expect("Failed to initialize FilePhishletRepository"));

    // 3. Initialize Service
    use crate::infrastructure::persistence::blacklist::FileBlacklistRepository;
    use crate::infrastructure::persistence::lure_repo::FileLureRepository;
    use crate::domain::repository::{BlacklistRepository, LureRepository};
    use crate::application::defense::DefenseService;
    use crate::infrastructure::intelligence::maxmind::GeoIpService;

    let blacklist_path = "blacklist.txt";
    let blacklist_repo: Arc<dyn BlacklistRepository> = Arc::new(FileBlacklistRepository::new(blacklist_path.to_string()).await.expect("Failed to initialize FileBlacklistRepository"));
    
    // Init GeoIpService (Assets expected in ./assets/ or equivalent)
    let geoip_service = Arc::new(GeoIpService::new("assets/GeoLite2-ASN.mmdb", "assets/GeoLite2-City.mmdb"));
    
    let defense_service = Arc::new(DefenseService::new(blacklist_repo, geoip_service));

    let lures_path = "lures.json";
    let lure_repo: Arc<dyn LureRepository> = Arc::new(FileLureRepository::new(lures_path.to_string()).await.expect("Failed to initialize FileLureRepository"));

    use crate::application::phantom::PhantomService;
    let phantom_service = Arc::new(PhantomService::new());

    use crate::application::siren::SirenService;
    let siren_service = Arc::new(SirenService::new(None, None)); // Uses env var OPENAI_API_KEY
    
    use crate::application::notification::NotificationService;
    use crate::infrastructure::notification::discord::DiscordNotifier;
    use crate::infrastructure::notification::telegram::TelegramNotifier;
    use crate::domain::notification::Notifier;

    let mut notifiers: Vec<Arc<dyn Notifier>> = Vec::new();
    
    if let Ok(webhook) = env::var("DISCORD_WEBHOOK") {
        notifiers.push(Arc::new(DiscordNotifier::new(webhook)));
    }
    
    if let (Ok(token), Ok(chat_id)) = (env::var("TELEGRAM_TOKEN"), env::var("TELEGRAM_CHAT_ID")) {
        notifiers.push(Arc::new(TelegramNotifier::new(token, chat_id)));
    }

    use crate::infrastructure::notification::slack::SlackNotifier;
    if let Ok(webhook) = env::var("SLACK_WEBHOOK") {
        notifiers.push(Arc::new(SlackNotifier::new(webhook)));
    }
    
    let notification_service = Arc::new(NotificationService::new(notifiers));
    
    // 3a. Initialize Advanced Modules
    use crate::application::apex::ApexService;
    let apex_service = Arc::new(ApexService::new());
    
    use crate::application::ragnarok::RagnarokService;
    let ragnarok_service = Arc::new(RagnarokService::new());
    
    // Environment Setup
    let frontend_dir = env::var("FRONTEND_DIR").unwrap_or_else(|_| "admin_panel".to_string());
    let frontend_path = std::path::Path::new(&frontend_dir).to_path_buf();
    let audio_path = frontend_path.join("audio");

    use crate::application::valkyrie::ValkyrieService;
    let valkyrie_service = Arc::new(ValkyrieService::new(&audio_path));
    
    use crate::application::smishing::SmishingService;
    let smishing_service = Arc::new(SmishingService::new());
    
    use crate::application::puppeteer::PuppeteerService;
    let puppeteer_service = Arc::new(PuppeteerService::new());

    // 3b. Singularity Services
    use crate::application::ghost::GhostService;
    let ghost_path = frontend_path.join("ghost_sessions");
    let ghost_service = Arc::new(GhostService::new(ghost_path));

    use crate::application::hydra::HydraService;
    let hydra_service = Arc::new(HydraService::new(std::path::PathBuf::from(db_path)).expect("Failed to init HydraService"));

    use crate::application::zeus::ZeusService;
    let zeus_service = Arc::new(ZeusService::default());

    use crate::application::void::VoidService;
    let void_service = Arc::new(VoidService::new().expect("Failed to init VoidService"));
    
    use crate::application::config::ConfigService;
    let config_service = Arc::new(ConfigService::new());
    
    use crate::application::harpy::HarpyService;
    let harpy_service = Arc::new(HarpyService::new());


    use crate::application::medusa::MedusaService;
    let medusa_service = Arc::new(MedusaService::new());

    use crate::application::venom::VenomService;
    let venom_service = Arc::new(VenomService::new());

    use crate::application::chameleon::ChameleonService;
    let chameleon_service = Arc::new(ChameleonService::new());

    use crate::application::titan::TitanService;
    let titan_service = Arc::new(TitanService::new());

    use crate::application::rondo::RondoService;
    let rondo_service = Arc::new(RondoService::new());
    
    use crate::application::mailer::MailerService;
    let mailer_service = Arc::new(MailerService::new());

    let base_domain = env::var("BASE_DOMAIN").unwrap_or_else(|_| "evilginx.local".to_string());
    
    // Initialize Rewriter
    use crate::application::rewriter::Rewriter;
    let rewriter = Arc::new(Rewriter::new(base_domain.clone(), phantom_service.clone(), apex_service.clone()));
    let service = Arc::new(PhishingService::new(
        session_repo, 
        phishlet_repo, 
        lure_repo, 
        rewriter,
        defense_service, 
        config_service,
        siren_service, 
        notification_service, 
        ragnarok_service, 
        valkyrie_service, 
        smishing_service, 
        puppeteer_service,
        ghost_service,
        hydra_service,
        zeus_service,
        void_service,
        venom_service,
        chameleon_service,
        titan_service,
        harpy_service,
        medusa_service,
        rondo_service,
        mailer_service,
        base_domain
    ));

    // 4. Start Interfaces (Proxy)
    let service_http = service.clone();
    let service_https = service.clone();
    
    let cert_path = "server.crt";
    let key_path = "server.key";
    let acme_email = env::var("ACME_EMAIL").ok();
    
    let has_tls = std::path::Path::new(cert_path).exists() && std::path::Path::new(key_path).exists();
    let use_acme = acme_email.is_some();
    
    tokio::spawn(async move {
        let port = 8080;
        let proxy_res = HttpProxy::new(port, service_http, None, None, None);
        if let Ok(proxy) = proxy_res {
             println!("Starting HTTP Proxy on port {}", port);
             if let Err(e) = proxy.run().await {
                 eprintln!("HTTP Proxy failed: {}", e);
             }
        } else {
             eprintln!("Failed to init HTTP Proxy: {:?}", proxy_res.err());
        }
    });

    if has_tls || use_acme {
        let acme_email_clone = acme_email.clone();
        tokio::spawn(async move {
            let port = 8443;
            let cert_p = if has_tls { Some(cert_path) } else { None };
            let key_p = if has_tls { Some(key_path) } else { None };
            
            let proxy_res = HttpProxy::new(port, service_https, cert_p, key_p, acme_email_clone);
            if let Ok(proxy) = proxy_res {
                println!("Starting HTTPS Proxy on port {} (ACME: {})", port, use_acme);
                if let Err(e) = proxy.run().await {
                     eprintln!("HTTPS Proxy failed: {}", e);
                }
            } else {
                 eprintln!("Failed to init HTTPS Proxy: {:?}", proxy_res.err());
            }
        });
        // Spawn Video Streamer
        // This code block seems to be incomplete or depends on external context (sender, Message, service_stream, session_stream)
        // For now, it's commented out to maintain syntactical correctness.
        /*
        let mut stream_task = tokio::spawn(async move {
            // Need to import Duration if not imported (std::time::Duration usually used via explicit path)
            let mut interval = tokio::time::interval(std::time::Duration::from_millis(100)); // 10 FPS
            loop {
                interval.tick().await;
                match service_stream.void_service.get_screenshot(&session_stream) {
                    Ok(_res) => {
                        if sender.send(Message::Binary(data)).await.is_err() {
                            break;
                        }
                    },
                    Err(_) => {
                        // Session might be dead or loading
                    }
                }
            }
        });
        */
    } else {
        println!("Skipping HTTPS Proxy (certs not found and ACME_EMAIL not set)");
    }


    // 5. Start Admin API
    use crate::interfaces::admin_api::AdminApi;
    let service_admin = service.clone();
    let admin_token = env::var("ADMIN_TOKEN").unwrap_or_else(|_| "secret".to_string());
    
    tokio::spawn(async move {
        let admin_api = AdminApi::new(1337, service_admin, admin_token, frontend_path);
        if let Err(e) = admin_api.run().await {
            eprintln!("Admin API Error: {}", e);
        }
    });

    // 6. Start CLI (Interactive)
    use crate::interfaces::cli::Cli;
    let service_cli = service.clone();
    
    println!("Starting Interactive CLI...");
    tokio::spawn(async move {
        let cli = Cli::new(service_cli);
        if let Err(e) = cli.run().await {
            eprintln!("CLI Error: {}", e);
        }
    });
    
    // Wait for shutdown signal
    match tokio::signal::ctrl_c().await {
        Ok(()) => println!("Shutting down..."),
        Err(err) => eprintln!("Unable to listen for shutdown signal: {}", err),
    }

    Ok(())
}
