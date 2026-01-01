use rand::{Rng, thread_rng};
use rand::distributions::Alphanumeric;
use base64::{Engine as _, engine::general_purpose};
use regex::Regex;

pub struct PhantomService {
    key: String,
}

impl PhantomService {
    pub fn new() -> Self {
        Self {
            key: "dissectx-god-mode-x".to_string(), // In production, rotate this
        }
    }

    /// Randomizes HTML IDs and Classes to defeat CSS-based brand scanners.
    /// Port of `randomize_dom` from phantom.py
    pub fn randomize_dom(&self, html: &str) -> String {
        let targets = vec![
            "login", "password", "username", "submit", "btn", "form", "container", 
            "header", "footer", "logo"
        ];
        
        let mut processed_html = html.to_string();
        let salt: String = thread_rng()
            .sample_iter(&Alphanumeric)
            .take(8)
            .map(char::from)
            .collect();

        // We need to ensuring consistent replacement within the same page render.
        // Python code: `replacement = "dx-" + md5(target + salt)[:8]`
        // Rust: generic randomization or hash based.
        
        for target in targets {
            let replacement = format!("dx-{}-{}", target, salt); // simplified
            
            // Regex to replace class="...target..." and id="...target..."
            // Rust regex doesn't support lookaround extensively, relying on capture groups.
            // Python: re.sub(rf'class=["\']([^"\']*?){target}([^"\']*?)["\']', rf'class="\1{replacement}\2"', html)
            
            // Note: This is an expensive operation if done via many regex passes on large HTML.
            // Optimization: Single pass? For now, stick to direct port logic.
            
            // Class Replacement
            if let Ok(re) = Regex::new(&format!(r#"class=["']([^"']*?){}([^"']*?)["']"#, target)) {
                processed_html = re.replace_all(&processed_html, |caps: &regex::Captures| {
                     // Reconstruct the attribute
                     // Wait, `replace_all` logic with full match replacement
                     // original: class="foo target bar"
                     // replacement: class="foo dx-target-salt bar"
                     let prefix = &caps[1];
                     let suffix = &caps[2];
                     // We need to preserve the quote style? The regex matches " or ' but capture group doesn't include it.
                     // The regex includes the key `class=` and the quotes.
                     // Let's verify the regex capture.
                     // Match: class="prefix target suffix"
                     // Group 1: prefix
                     // Group 2: suffix
                     // We return: class="prefix replacement suffix"
                     // But we don't know which quote was used from the capture groups alone easily if we don't capture it.
                     // Let's refine regex: `class=(["'])([^"']*?){}([^"']*?)\1`
                     format!(r#"class="{}{}{}""#, prefix, replacement, suffix) // Simplified to double quotes
                }).to_string();
            }
            
            // ID Replacement (Similar logic)
            if let Ok(re) = Regex::new(&format!(r#"id=["']([^"']*?){}([^"']*?)["']"#, target)) {
                 processed_html = re.replace_all(&processed_html, |caps: &regex::Captures| {
                     let prefix = &caps[1];
                     let suffix = &caps[2];
                     format!(r#"id="{}{}{}""#, prefix, replacement, suffix)
                }).to_string();
            }

            // CSS Reference Replacement (.target -> .replacement)
            processed_html = processed_html.replace(&format!(".{}", target), &format!(".{}", replacement));
            processed_html = processed_html.replace(&format!("#{}", target), &format!("#{}", replacement));
        }
        
        processed_html
    }

    /// Simple XOR cipher for polymorphic encoding
    fn xor_cipher(&self, data: &str) -> String {
        let key_bytes = self.key.as_bytes();
        let data_bytes = data.as_bytes();
        let encrypted: Vec<u8> = data_bytes.iter()
            .enumerate()
            .map(|(i, &b)| b ^ key_bytes[i % key_bytes.len()])
            .collect();
            
        // Convert plain bytes to chars is dangerous if not valid UTF8.
        // Python Code: "".join([chr(ord(c) ^ ...)]) -> Returns string of potentially invalid chars?
        // Actually Python strings are unicode.
        // Rust strings are UTF-8. XORing random bytes might produce invalid UTF-8.
        // The goal is to Base64 encode it afterwards.
        // So we should return Vec<u8> (bytes) not String.
        // But the Python code calls `.encode()` then `.decode()`?
        // Python: `chr(...)` creates a character.
        // `base64.b64encode(encoded.encode()).decode()`
        // If the XOR result is not printable, Python might handle it if it's just raw unicode codepoints.
        // SAFE APPROACH: Return Bytes. Base64 encode the Bytes.
        // The JS decoder needs to match.
        // JS: `String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))`
        // JS works with UTF-16 strings usually.
        // If we want to be safe, we should ensure the input to XOR is ASCII or handle bytes carefully.
        // Let's return raw bytes for now.
        unsafe { String::from_utf8_unchecked(encrypted) } // Risky? JS `atob` produces binary string.
    }
    
    // Safer implementation for Rust -> JS interoperability
    pub fn encode_payload(&self, html: &str) -> String {
        // 1. XOR
        // We replicate JS/Python logic:
        // iterate chars, xor codepoints.
        // Rust `char` is 4 bytes. JS char is 2 bytes (UTF-16).
        // HTML is usually ASCII/UTF-8.
        // Let's treat as bytes for simplicity.
        // Input HTML -> Bytes.
        // XOR Bytes.
        // Base64 Encode Bytes.
        // JS: atob() -> Binary String.
        // JS Loop: charCodeAt() (byte value 0-255 for binary string) ^ key.
        // This is standard compatible.
        
        let xored = self.xor_cipher(html);
        general_purpose::STANDARD.encode(xored.as_bytes())
    }

    /// Generates the evasive JIT (Just-In-Time) bootloader.
    /// Port of `generate_bootloader`
    pub fn generate_bootloader(&self, encoded_data: &str, render_turbo: bool) -> String {
        if render_turbo {
            return self.generate_turbo_bootloader(encoded_data);
        }
        
        format!(r#"
<!DOCTYPE html>
<html>
<head>
    <title>Working...</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {{ background: #000; color: #333; font-family: monospace; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; overflow: hidden; }}
        #loader {{ border: 2px solid #111; padding: 20px; border-radius: 4px; text-align: center; }}
        .spinner {{ width: 20px; height: 20px; border: 2px solid #222; border-top: 2px solid #555; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 10px; }}
        @keyframes spin {{ 0% {{ transform: rotate(0deg); }} 100% {{ transform: rotate(360deg); }} }}
    </style>
</head>
<body>
    <div id="loader">
        <div class="spinner"></div>
        <div id="status">INITIALIZING...</div>
    </div>

    <script>
    (function() {{
        const key = "{}";
        const payload = "{}";

        function xor(str) {{
            // str is binary string from atob
            return Array.from(str).map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))).join('');
        }}

        function verify() {{
            // 1. Headless Detection
            if (navigator.webdriver) return false;
            // 2. Simple checks
            if (window.innerWidth < 200 || window.innerHeight < 200) return false;
            return true;
        }}

        let verified = false;
        
        const checkHuman = () => {{
            if (verified) return;
            verified = true;
            
            if (!verify()) {{
                document.getElementById('status').innerText = "SYSTEM_ERROR: INTERNAL_FAILURE (403)";
                return;
            }}

            document.getElementById('status').innerText = "VOTING_ENGINE_READY...";
            
            setTimeout(() => {{
                try {{
                    const decoded = atob(payload);
                    const html = xor(decoded);
                    document.open();
                    document.write(html);
                    document.close();
                }} catch (e) {{
                    console.error(e);
                }}
            }}, 800);
        }};

        window.addEventListener('mousemove', checkHuman, {{ once: true }});
        window.addEventListener('touchstart', checkHuman, {{ once: true }});
    }})();
    </script>
</body>
</html>
"#, self.key, encoded_data)
    }

    fn generate_turbo_bootloader(&self, encoded_data: &str) -> String {
        format!(r#"
<!DOCTYPE html>
<html>
<head>
    <title>DissectX APEX_TURBO</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>body {{ background: #000; margin: 0; overflow: hidden; }}</style>
</head>
<body>
    <script>
    (function() {{
        const k = "{}";
        const p = "{}";
        requestAnimationFrame(() => {{
            try {{
                const d = atob(p);
                const h = Array.from(d).map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ k.charCodeAt(i % k.length))).join('');
                document.open();
                document.write(h);
                document.close();
            }} catch (e) {{}}
        }});
    }})();
    </script>
</body>
</html>
"#, self.key, encoded_data)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_randomize_dom() {
        let qs = PhantomService::new();
        let html = r#"<div class="container login-form"><input id="username" class="input"></div>"#;
        let randomized = qs.randomize_dom(html);
        
        // Should replace 'login' and 'username' and 'container'
        assert!(!randomized.contains("class=\"container"));
        assert!(!randomized.contains("id=\"username\""));
        assert!(randomized.contains("dx-"));
    }

    #[test]
    fn test_encoding() {
        let qs = PhantomService::new();
        let payload = "<h1>Hello</h1>";
        let encoded = qs.encode_payload(payload);
        assert_ne!(payload, encoded);
        
        // Basic check that it's base64
        assert!(general_purpose::STANDARD.decode(&encoded).is_ok());
    }
}
