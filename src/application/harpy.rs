use serde_json::json;

#[derive(Clone)]
pub struct HarpyService {
    // Configuration could go here, e.g., default app names
}

impl HarpyService {
    pub fn new() -> Self {
        Self {}
    }

    pub fn generate_manifest(&self, name: &str, short_name: &str, start_url: &str, icon_url: &str) -> String {
        let manifest = json!({
            "name": name,
            "short_name": short_name,
            "start_url": start_url,
            "display": "standalone",
            "background_color": "#ffffff",
            "theme_color": "#000000",
            "icons": [
                {
                    "src": icon_url,
                    "sizes": "192x192", // Standard size, can add more
                    "type": "image/png"
                },
                {
                    "src": icon_url,
                    "sizes": "512x512",
                    "type": "image/png"
                }
            ]
        });
        manifest.to_string()
    }

    pub fn generate_deep_link_hijack(&self, scheme: &str, fallback_url: &str) -> String {
        format!(r#"
            (function() {{
                var scheme = "{}";
                var fallback = "{}";
                // Attempt to launch app
                setTimeout(function() {{
                     window.location = fallback;
                }}, 2500);
                window.location = scheme;
            }})();
        "#, scheme, fallback_url)
    }
}
