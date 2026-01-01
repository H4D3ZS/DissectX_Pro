// use anyhow::Result;
use serde::{Deserialize, Serialize};

// Chameleon Branding Engine
// Ports logic from `src/domain/branding/chameleon.py`

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct BrandData {
    pub domain: String,
    pub logo: String,
    pub company: String,
}

pub struct ChameleonService;

impl Default for ChameleonService {
    fn default() -> Self {
        Self::new()
    }
}

impl ChameleonService {
    pub fn new() -> Self {
        Self
    }

    pub fn analyze_target(&self, target: &str) -> BrandData {
        let domain = if let Some(idx) = target.find('@') {
            &target[idx+1..]
        } else {
            target
        };

        let clean_domain = domain.trim_start_matches("https://")
                                 .trim_start_matches("http://")
                                 .split('/')
                                 .next()
                                 .unwrap_or(domain);

        // In a real implementation this would fetch from Clearbit or Google
        // For now, we return the Google Favicon API URL
        let logo_url = format!("https://www.google.com/s2/favicons?domain={}&sz=128", clean_domain);
        
        let company = clean_domain.split('.').next().unwrap_or("Unknown").to_string();
        // Capitalize first letter
        let company_title = company[0..1].to_uppercase() + &company[1..];

        BrandData {
            domain: clean_domain.to_string(),
            logo: logo_url,
            company: company_title,
        }
    }

    // Logic to adapt HTML with the brand data
    pub fn adapt_html(&self, html: &str, brand: &BrandData) -> String {
        // Simple replacement prototype
        // 1. Inject CSS for logo replacement if IDs match
        let injection = format!(r#"
        <style>
            .logo, #logo {{
                content: url("{}");
            }}
            body {{
                /* Dynamic Background based on company could go here */
            }}
        </style>
        <script>
            document.addEventListener('DOMContentLoaded', () => {{
                // Replace text placeholders
                document.querySelectorAll('.company-name').forEach(el => el.innerText = "{}");
                document.title = "Login to " + "{}";
            }});
        </script>
        "#, brand.logo, brand.company, brand.company);

        html.replace("</head>", &format!("{}</head>", injection))
    }
}
