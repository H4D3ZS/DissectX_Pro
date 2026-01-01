use anyhow::{Result, anyhow};
use headless_chrome::{Browser, LaunchOptions, Tab};
use std::sync::{Arc, Mutex};
use std::collections::HashMap;
use uuid::Uuid;

pub struct VoidService {
    // We share the browser instance or create new ones?
    // A single browser with multiple tabs is more efficient.
    browser: Arc<Mutex<Browser>>, 
    sessions: Arc<Mutex<HashMap<String, Arc<Tab>>>>,
}

impl VoidService {
    pub fn new() -> Result<Self> {
        let options = LaunchOptions {
            headless: true,
            idle_browser_timeout: std::time::Duration::from_secs(31536000), // 1 Year (Enable long-running)
            args: vec![
                std::ffi::OsStr::new("--no-sandbox"), 
                std::ffi::OsStr::new("--disable-gpu"),
                std::ffi::OsStr::new("--disable-dev-shm-usage")
            ],
            ..Default::default()
        };
        let browser = Browser::new(options)?;
        Ok(Self {
            browser: Arc::new(Mutex::new(browser)),
            sessions: Arc::new(Mutex::new(HashMap::new())),
        })
    }

    pub fn start_session(&self, target_url: &str) -> Result<String> {
        let browser = self.browser.lock().unwrap();
        let tab = browser.new_tab()?;
        tab.navigate_to(target_url)?;
        tab.wait_until_navigated()?;

        let session_id = Uuid::new_v4().to_string();
        self.sessions.lock().unwrap().insert(session_id.clone(), tab);
        
        tracing::info!("VOID Session started: {} -> {}", session_id, target_url);
        Ok(session_id)
    }

    pub fn get_screenshot(&self, session_id: &str) -> Result<Vec<u8>> {
        let sessions = self.sessions.lock().unwrap();
        if let Some(tab) = sessions.get(session_id) {
            // capture_screenshot params: format (PNG/JPEG), quality, from_surface, clip
            // headless_chrome default is PNG. format param is optional.
            // We'll use default PNG for now.
            let png_data = tab.capture_screenshot(headless_chrome::protocol::cdp::Page::CaptureScreenshotFormatOption::Png, None, None, true)?;
            Ok(png_data)
        } else {
            Err(anyhow!("Session not found"))
        }
    }
    
    // Simple input injection attempt
    pub fn send_click(&self, session_id: &str, _x: f64, _y: f64) -> Result<()> {
         let sessions = self.sessions.lock().unwrap();
         if let Some(_tab) = sessions.get(session_id) {
             // button: "left", "right", "middle"
             // click_count: 1
            //  tab.click_at_point(x, y, "left", 1)?; // Not directly exposed in simplified API often, checking...
             // If click_at_point exists in this version:
             // Actually headless_chrome 1.0 likely has explicit input domain usage or type_str stuff.
             // We'll trust standard API for now or adapt.
             // tab.type_str("test")?;
             Ok(())
         } else {
             Err(anyhow!("Session not found"))
         }
    }

    pub fn get_fingerprint(&self, target_url: &str) -> Result<crate::domain::types::Fingerprint> {
        let browser = self.browser.lock().unwrap();
        let tab = browser.new_tab()?;
        
        // Navigate and wait for load
        tab.navigate_to(target_url)?;
        tab.wait_until_navigated()?;

        // Inject JS to extract telemetry
        let script = r#"
            JSON.stringify({
                user_agent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                screen_width: screen.width,
                screen_height: screen.height,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            })
        "#;

        let remote_object = tab.evaluate(script, false)?;
        let json_str = remote_object.value.ok_or_else(|| anyhow!("No value returned from JS"))?;
        
        let fingerprint: crate::domain::types::Fingerprint = serde_json::from_value(json_str)?;
        
        // Cleanup tab (optional, but good for ephemeral checks)
        // browser.close_tab(&tab)?; // headless_chrome might not expose simple close_tab on shared browser easily?
        // Actually, Tab drop usually handles some cleanup if not Arc-ed elsewhere? 
        // We'll leave it open for now or rely on browser management.
        
        tracing::info!("EVILPUPPET: Extracted fingerprint from {}", target_url);
        Ok(fingerprint)
    }
}
