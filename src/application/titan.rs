use base64::{Engine as _, engine::general_purpose};
use serde::{Deserialize, Serialize};

// Titan Structural Evasion Engine
// Ports logic from `src/domain/security/titan.py`

pub struct TitanService {
    key: String,
}

#[derive(Serialize, Deserialize)]
pub struct TitanPayload {
    pub html: String,
    pub turbo: bool,
}

#[derive(Serialize, Deserialize)]
pub struct TitanResponse {
    pub obfuscated_html: String,
}

impl Default for TitanService {
    fn default() -> Self {
        Self::new()
    }
}

impl TitanService {
    pub fn new() -> Self {
        Self {
            key: "titan-omega-shield".to_string(),
        }
    }

    fn xor_encode(&self, data: &str) -> String {
        let key_bytes = self.key.as_bytes();
        let data_bytes = data.as_bytes();
        let encoded: Vec<u8> = data_bytes.iter()
            .enumerate()
            .map(|(i, &b)| b ^ key_bytes[i % key_bytes.len()])
            .collect();
        // Return as header-less Base64
        general_purpose::STANDARD.encode(encoded)
    }

    pub fn generate_titan_lure(&self, html: &str, turbo: bool) -> String {
        let encoded_payload = self.xor_encode(html);

        if turbo {
            return self.generate_turbo_titan_lure(&encoded_payload);
        }

        format!(r#"
<!DOCTYPE html>
<html>
<head>
    <title>Security Verification</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body, html {{ margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }}
        #titan-root {{ position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1000; display: flex; align-items: center; justify-content: center; }}
        canvas#v-layer {{ width: 100%; height: 100%; background: #050505; cursor: crosshair; }}
    </style>
</head>
<body>
    <div id="titan-container"></div>
    <div id="titan-root">
        <canvas id="v-layer"></canvas>
    </div>

    <script>
    (function() {{
        const canvas = document.getElementById('v-layer');
        const ctx = canvas.getContext('2d');
        const container = document.getElementById('titan-container');
        const key = "{}";
        const payload = "{}";

        Object.defineProperty(navigator, 'webdriver', {{ get: () => undefined }});
        window.chrome = window.chrome || {{ runtime: {{}} }};
        
        function resize() {{
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            draw();
        }}
        
        function draw() {{
            ctx.fillStyle = '#050505';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#fff';
            ctx.font = '16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SECURITY VERIFICATION REQUIRED', canvas.width / 2, canvas.height / 2 - 40);
            
            ctx.strokeStyle = '#333';
            ctx.strokeRect(canvas.width / 2 - 100, canvas.height / 2 - 10, 200, 20);
            
            ctx.fillStyle = '#ff3333';
            ctx.fillText('CLICK ANYWHERE TO VERIFY', canvas.width / 2, canvas.height / 2 + 40);
        }}
        
        window.addEventListener('resize', resize);
        resize();

        let activated = false;
        canvas.addEventListener('click', () => {{
            if (activated) return;
            activated = true;
            
            canvas.style.transition = 'opacity 0.5s';
            canvas.style.opacity = '0';
            
            setTimeout(() => {{
                document.getElementById('titan-root').remove();
                
                const shadow = container.attachShadow({{ mode: 'closed' }});
                const decoded = atob(payload);
                const html = Array.from(decoded).map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))).join('');
                
                const template = document.createElement('div');
                template.innerHTML = html;
                shadow.appendChild(template);
                
                template.querySelectorAll('script').forEach(oldScript => {{
                    const newScript = document.createElement('script');
                    Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                    newScript.appendChild(document.createTextNode(oldScript.innerHTML));
                    shadow.appendChild(newScript);
                }});
            }}, 500);
        }});
    }})();
    </script>
</body>
</html>
"#, self.key, encoded_payload)
    }

    fn generate_turbo_titan_lure(&self, encoded_payload: &str) -> String {
        format!(r#"
<!DOCTYPE html>
<html>
<head>
    <title>Working...</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>body, html {{ margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }}</style>
</head>
<body>
    <div id="t-container"></div>
    <script>
    (function() {{
        const key = "{}";
        const payload = "{}";
        const container = document.getElementById('t-container');
        
        const run = () => {{
            try {{
                const shadow = container.attachShadow({{ mode: 'closed' }});
                const d = atob(payload);
                const h = Array.from(d).map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))).join('');
                const t = document.createElement('div');
                t.innerHTML = h;
                shadow.appendChild(t);
                
                t.querySelectorAll('script').forEach(s => {{
                    const ns = document.createElement('script');
                    Array.from(s.attributes).forEach(a => ns.setAttribute(a.name, a.value));
                    ns.appendChild(document.createTextNode(s.innerHTML));
                    shadow.appendChild(ns);
                }});
            }} catch(e) {{}}
        }};

        if (window.requestIdleCallback) {{
            requestIdleCallback(run);
        }} else {{
            setTimeout(run, 0);
        }}
    }})();
    </script>
</body>
</html>
"#, self.key, encoded_payload)
    }
}
