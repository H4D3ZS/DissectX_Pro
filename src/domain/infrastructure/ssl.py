import subprocess
import logging
import os
from typing import Dict, Any, Optional

class CertbotManager:
    """
    Project SSL_AUTO: Automated SSL Certificate Management.
    Wraps Certbot to issue and renew certificates automatically.
    """
    
    def __init__(self, email: str = "security@admin.com"):
        self.email = email
        self.cert_path = "/etc/letsencrypt/live"

    def issue_cert(self, domain: str, method: str = "standalone") -> bool:
        """
        Issues a new SSL certificate for the given domain.
        
        Args:
            domain: The domain name.
            method: 'standalone' (spins up temp server) or 'webroot' (uses existing).
        
        Returns:
            True if successful, False otherwise.
        """
        logging.info(f"[*] SSL_AUTO: Requesting certificate for {domain} via {method}...")
        
        cmd = [
            "certbot", "certonly",
            "--non-interactive",
            "--agree-tos",
            "-m", self.email,
            "-d", domain
        ]
        
        if method == "standalone":
            cmd.append("--standalone")
        elif method == "webroot":
            cmd.extend(["--webroot", "-w", "/var/www/html"]) # Assumes Nginx/Apache root
            
        try:
            # Check if certbot is installed
            subprocess.run(["which", "certbot"], check=True, stdout=subprocess.DEVNULL)
            
            # Run Certbot
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                logging.info(f"[+] SSL_AUTO: Certificate issued successfully for {domain}")
                return True
            else:
                logging.error(f"[-] SSL_AUTO: Failed to issue cert: {result.stderr}")
                return False
                
        except FileNotFoundError:
            logging.error("[-] SSL_AUTO: Certbot not found. Please install certbot.")
            return False
        except Exception as e:
            logging.error(f"[-] SSL_AUTO: Execution error: {e}")
            return False

    def renew_all(self):
        """Renews all certificates that are near expiry."""
        logging.info("[*] SSL_AUTO: Renewing all certificates...")
        try:
            subprocess.run(["certbot", "renew"], check=True)
            logging.info("[+] SSL_AUTO: Renewal complete.")
        except Exception as e:
            logging.error(f"[-] SSL_AUTO: Renewal failed: {e}")

    def get_cert_path(self, domain: str) -> Optional[Dict[str, str]]:
        """Returns the paths to the fullchain and privkey for a domain."""
        base_dir = os.path.join(self.cert_path, domain)
        fullchain = os.path.join(base_dir, "fullchain.pem")
        privkey = os.path.join(base_dir, "privkey.pem")
        
        if os.path.exists(fullchain) and os.path.exists(privkey):
            return {"fullchain": fullchain, "privkey": privkey}
        return None
