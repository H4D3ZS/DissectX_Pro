import requests
import logging
from datetime import datetime
from typing import Dict, Any

class ChameleonEngine:
    """Project CHAMELEON: Context-Aware Brand Analysis and Asset Discovery."""
    
    def __init__(self):
        """Initializes the Chameleon Engine."""
        pass

    def analyze_target(self, target_input: str) -> Dict[str, Any]:
        """
        Analyzes a target domain or email to fetch branding assets (logos, company names).
        
        Args:
            target_input: The target email address or domain.
            
        Returns:
            A dictionary containing the analyzed brand data.
        """
        domain = target_input
        if "@" in target_input:
            domain = target_input.split('@')[1]
            
        # Clean domain
        domain = domain.replace("https://", "").replace("http://", "").split('/')[0]
        
        # Default logo using Google Favicon API (high res sz=128)
        logo_url = f"https://www.google.com/s2/favicons?domain={domain}&sz=128"
        
        # Attempt to get a better logo from Clearbit
        try:
            clearbit_url = f"https://logo.clearbit.com/{domain}"
            r = requests.get(clearbit_url, timeout=5)
            if r.status_code == 200:
                logo_url = clearbit_url
        except Exception as e:
            logging.debug(f"ChameleonEngine: Clearbit logo fetch failed for {domain}: {e}")
            
        return {
            "domain": domain,
            "logo": logo_url,
            "company": domain.split('.')[0].title(),
            "detected_at": datetime.now().isoformat()
        }
