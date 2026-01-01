use anyhow::Result;
use headless_chrome::{Browser, LaunchOptions};
pub struct PuppeteerService {
    // Keep browser instance or launch per request?
    // For now, simple launch per request to avoid complexity with Arc<Mutex<Browser>>
}

impl PuppeteerService {
    pub fn new() -> Self {
        Self {}
    }

    /// Takes a screenshot of a URL
    pub fn screenshot_url(&self, url: &str) -> Result<Vec<u8>> {
        let options = LaunchOptions {
            headless: true,
            ..Default::default()
        };
        
        let browser = Browser::new(options)?;
        let tab = browser.new_tab()?;
        
        tab.navigate_to(url)?;
        tab.wait_until_navigated()?;
        
        let png_data = tab.capture_screenshot(
            headless_chrome::protocol::cdp::Page::CaptureScreenshotFormatOption::Png,
            None,
            None,
            true
        )?;
        
        Ok(png_data)
    }

    /// Dumps the HTML of a page after JS execution (DOM snapshot)
    pub fn dump_page_html(&self, url: &str) -> Result<String> {
        let options = LaunchOptions {
            headless: true,
            ..Default::default()
        };
        
        let browser = Browser::new(options)?;
        let tab = browser.new_tab()?;
        
        tab.navigate_to(url)?;
        tab.wait_until_navigated()?;
        
        // Get Content
        let content = tab.get_content()?;
        Ok(content)
    }
}
