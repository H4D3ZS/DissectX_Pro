use std::sync::Arc;
use crate::domain::repository::BlacklistRepository;
use crate::infrastructure::intelligence::maxmind::GeoIpService;

pub struct DefenseService {
    blacklist_repo: Arc<dyn BlacklistRepository>,
    geoip_service: Arc<GeoIpService>,
}

impl DefenseService {
    pub fn new(blacklist_repo: Arc<dyn BlacklistRepository>, geoip_service: Arc<GeoIpService>) -> Self {
        Self { blacklist_repo, geoip_service }
    }

    pub fn get_country_iso(&self, ip: &str) -> Option<String> {
         if let Ok(ip_addr) = ip.parse::<std::net::IpAddr>() {
             return self.geoip_service.get_country_iso(ip_addr);
         }
         None
    }

    pub fn check_asn(&self, ip: &str) -> bool {
        if let Ok(ip_addr) = ip.parse::<std::net::IpAddr>() {
             if let Some(asn) = self.geoip_service.get_asn(ip_addr) {
                 let blocked_asns = vec![
                     15169, 16509, 14618, 8075, 20940, 13335, 14061, 20473, 396982, 396983, 54600, 45102,
                 ];
                 if blocked_asns.contains(&asn) {
                     return false;
                 }
             }
        }
        true
    }

    pub fn check_user_agent(&self, ua: &str) -> bool {
        let bots = vec![
            "Googlebot", "Bingbot", "Slurp", "DuckDuckBot", "Baiduspider", 
            "YandexBot", "Sogou", "Exabot", "facebookexternalhit", "facebot", 
            "ia_archiver", "curl", "wget", "python-requests", "Go-http-client",
            "GPTBot", "ChatGPT-User", "CCBot", "anthropic-ai", "ClaudeBot", 
            "Google-Extended", "Bytespider", "Diffbot", "ImagesiftBot", "Omgilibot",
        ];
        
        for bot in bots {
            if ua.contains(bot) {
                return false;
            }
        }
        true
    }

    pub async fn calculate_victim_score(&self, ip: &str, user_agent: &str) -> u32 {
        let mut score = 0;

        if !self.check_asn(ip) {
            score += 50;
        }

        if let Ok(ip_addr) = ip.parse::<std::net::IpAddr>() {
             if let Some(org) = self.geoip_service.get_org(ip_addr) {
                 let bad_keywords = vec!["Cloud", "DC", "Privacy", "Proxy", "VPN", "Security"];
                 for kw in bad_keywords {
                     if org.contains(kw) { score += 20; }
                 }
             }
        }

        if !self.check_user_agent(user_agent) {
            score += 100;
        }

        if let Ok(true) = self.blacklist_repo.is_blocked(ip).await {
            score += 200;
        }

        score
    }

    pub async fn add_to_blacklist(&self, ip: &str) -> anyhow::Result<()> {
        self.blacklist_repo.add(ip).await
    }
}
