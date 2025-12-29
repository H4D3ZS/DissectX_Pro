import logging
from typing import Dict, Any, Optional
from src.domain.phishing.reality_fork import RealityForkEngine
from src.domain.phishing.cognitive import CognitivePayloadEngine
from src.domain.phishing.identity_drift import IdentityDriftService

class ApexService:
    """
    Application Service to orchestrate Project APEX (Cognitive Reality Phishing).
    """
    
    def __init__(self, fork: RealityForkEngine, cognitive: CognitivePayloadEngine, drift: IdentityDriftService):
        self.fork = fork
        self.cognitive = cognitive
        self.drift = drift

    def apply_apex_tactics(self, html: str, config: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> str:
        """
        Applies APEX-tier cognitive manipulation to a lure.
        """
        logging.info("[*] ApexService: Applying Project APEX tactics...")
        
        final_html = html
        
        # 1. Trust Anchors (Cognitive Layer)
        if config.get("apex_trust_anchors", False):
            # Default to microsoft for now, can be dynamic
            theme = "microsoft_banner"
            final_html = self.cognitive.inject_trust_anchors(final_html, theme=theme, context=context)
            if config.get("apex_meta_modal", False):
                final_html = final_html.replace("<body>", "<body>" + self.cognitive.generate_meta_security_modal())
                
        # 2. Reality Forking (Auth Layer)
        if config.get("apex_reality_fork", False):
            final_html = final_html + self.fork.generate_fork_payload()
            
        # 3. Identity Drift (Persistence Layer)
        if config.get("apex_identity_drift", False):
            final_html = final_html + self.drift.generate_drift_script()
            
        return final_html
