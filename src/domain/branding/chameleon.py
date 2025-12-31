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

    def adapt_lure(self, html: str, fingerprint: Dict[str, Any], siren_instance: Any = None) -> str:
        """
        Project CHAMELEON-X: Context-Aware Lure rewriting.
        Dynamically modifies HTML based on victim context.
        """
        company = fingerprint.get("company", "Corporate")
        city = fingerprint.get("city", "")
        
        logging.info(f"[*] CHAMELEON-X: Adapting lure for {company} in {city}...")
        
        # 1. Fetch Dynamic Assets
        # Background: Try to find an office building in their city or generic corporate
        bg_query = f"office building {company} {city}"
        bg_url = f"https://source.unsplash.com/1600x900/?{bg_query.replace(' ', ',')}"
        
        # Logo: Already likely fetched, but ensuring we have a domain-based one
        domain = fingerprint.get("domain", "google.com")
        logo_url = f"https://logo.clearbit.com/{domain}"

        # 2. Text Adaptation (LLM or Template)
        welcome_text = f"Sign in to {company}"
        if siren_instance:
            # Use LLM to generate a highly trusted prompt
            prompt = [
                {"role": "system", "content": "You are a red team social engineer. Rewrite the login prompt."},
                {"role": "user", "content": f"Rewrite 'Sign in' for a {company} employee portal in {city}. Make it sound official and internal. Max 5 words."}
            ]
            try:
                # Assuming siren_instance has a generic chat method or we use OpenAI directly if configured
                # For this implementation, we'll try a direct method if available, else fallback
                if hasattr(siren_instance, "ask"):
                    # We'd need to adapt the prompt to Siren's expected format (history list)
                    history = [{"text": prompt[1]["content"], "from": "user"}]
                    response = siren_instance.ask(history)
                    if response: welcome_text = response.strip('"')
            except Exception as e:
                logging.error(f"CHAMELEON-X: AI Rewrite failed: {e}")

        # 3. HTML Injection
        # We look for standard placeholders or common selectors
        
        # Replace Logo
        if 'id="logo"' in html or 'class="logo"' in html:
            # Simple string replace for prototype
            # In production, use BeautifulSoup for robust DOM manipulation
            html = html.replace('src="logo.png"', f'src="{logo_url}"')
            html = html.replace("src='logo.png'", f"src='{logo_url}'")
            
        # Replace Background
        # Inject a style block to override body background
        injection = f"""
        <style>
            body {{
                background-image: url('{bg_url}') !important;
                background-size: cover !important;
                background-repeat: no-repeat !important;
                backdrop-filter: blur(5px);
            }}
            .login-header-text {{ content: "{welcome_text}"; }} /* Conceptual */
        </style>
        <script>
            document.addEventListener('DOMContentLoaded', () => {{
                const titles = document.querySelectorAll('h1, h2, .login-title');
                titles.forEach(t => t.innerText = "{welcome_text}");
                
                const logos = document.querySelectorAll('img.logo, img#logo');
                logos.forEach(img => img.src = "{logo_url}");
            }});
        </script>
        """
        
        return html.replace("</head>", f"{injection}</head>")
