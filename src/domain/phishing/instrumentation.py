import re
import logging
from typing import Dict, Any, Optional
from src.infrastructure.web.constants import TRACKERS_REGEX, CSS_INJECTION, ERROR_SUPPRESSOR, HARVESTER_JS, SCOPE_GUARD_JS

class LureInstrumenter:
    """Domain Service for surgical instrumentation of phishing lures."""
    
    def __init__(self):
        pass

    def instrument(self, html: str, ragnarok_payload: Optional[str] = None) -> str:
        """
        Applies standard DissectX instrumentation patches to a lure.
        
        Args:
            html: Raw HTML content.
            ragnarok_payload: Optional autonomous extraction payload (Project RAGNAROK).
            
        Returns:
            Instrumented HTML.
        """
        logging.debug("[*] LureInstrumenter: Applying standard patches...")
        
        # 1. Strip Tracking & Anti-Cloning
        html = re.sub(r'<script[^>]*src=[^>]*?' + TRACKERS_REGEX + r'[^>]*?></script>', '<!-- Stripped Tracker Script -->', html, flags=re.I)
        html = re.sub(r'<script[^>]*>[\s\S]*?recaptcha\.anchor\.ErrorMain\.init[\s\S]*?</script>', '<!-- Stripped Inline Captcha -->', html, flags=re.I)
        html = re.sub(r'<div[^>]*id="rc-anchor-container"[\s\S]*?</div>', '<!-- Stripped Anchor Container -->', html, flags=re.I)
        html = re.sub(r'navigator\.serviceWorker\.register', '// SW Disabled', html)

        # 2. Inject CSS/JS Headers
        if "<head>" in html:
            html = html.replace("<head>", "<head>" + CSS_INJECTION + ERROR_SUPPRESSOR)
        else:
            html = CSS_INJECTION + ERROR_SUPPRESSOR + html

        # 3. Inject Harvester JS & Ragnarok Payload & Scope Guard
        payloads = HARVESTER_JS + SCOPE_GUARD_JS + (ragnarok_payload if ragnarok_payload else "")
        
        if "</body>" in html:
            html = html.replace("</body>", payloads + "</body>")
        else:
            html = html + payloads
            
        return html
