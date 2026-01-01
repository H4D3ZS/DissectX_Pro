use anyhow::Result;
use rand::Rng;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

// Venom SEO Propagation Engine
// Ports logic from `src/domain/propagation/venom.py`

pub struct VenomService {
    keywords: Vec<&'static str>,
    cities: Vec<&'static str>,
}

#[derive(Serialize, Deserialize)]
pub struct VenomPayload {
    pub lure_url: String,
    pub keywords: Option<Vec<String>>, 
    pub count: usize,
}

impl Default for VenomService {
    fn default() -> Self {
        Self::new()
    }
}

impl VenomService {
    pub fn new() -> Self {
        Self {
            keywords: vec![
                "employee handbook template", "secure login portal", 
                "hr compliance form", "payroll viewer 2024",
                "vpn connection fix", "remote access tool free"
            ],
            cities: vec!["nyc", "london", "tokyo", "sg", "sydney"],
        }
    }

    pub fn generate_doorway_page(&self, keyword: &str, lure_url: &str) -> String {
        let title = format!("{} - Official Download", keyword);
        let content = format!(r#"
        <html>
        <head>
            <title>{}</title>
            <meta name="description" content="Free secure download for {}. Enterprise compliant.">
            <script>
                // Anti-Bot: Redirect Humans
                const isBot = /bot|google|baidu|bing|msn|duckduckgo|teoma|slurp|yandex/i.test(navigator.userAgent);
                if (!isBot) {{
                     window.location.replace("{}");
                }}
            </script>
        </head>
        <body>
            <article>
                <h1>{}</h1>
                <p>Welcome to the official repository for {}. This resource is trusted by thousands of enterprises.</p>
                <div style="display:none">{} download, {} free, {} login</div>
            </article>
        </body>
        </html>
        "#, title, keyword, lure_url, keyword, keyword, keyword, keyword, keyword);
        
        content
    }

    pub fn mass_propagate(&self, payload: VenomPayload) -> Result<HashMap<String, String>> {
        let mut rng = rand::thread_rng();
        let mut generated = HashMap::new();
        
        // Use provided keywords or defaults
        let keywords = if let Some(kws) = payload.keywords {
            if kws.is_empty() { self.keywords.iter().map(|s| s.to_string()).collect() } else { kws }
        } else {
            self.keywords.iter().map(|s| s.to_string()).collect()
        };

        for i in 0..payload.count {
            let kw_base = &keywords[rng.gen_range(0..keywords.len())];
            let city = self.cities[rng.gen_range(0..self.cities.len())];
            
            let final_kw = format!("{} {}", kw_base, city);
            let filename = format!("{}-{}.html", final_kw.replace(' ', "-"), i);
            
            let html = self.generate_doorway_page(&final_kw, &payload.lure_url);
            generated.insert(filename, html);
        }

        Ok(generated)
    }
}
