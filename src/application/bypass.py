import logging
from typing import Dict, Any, Optional
from src.domain.security.security import MedusaGuard
from src.domain.security.phantom import PhantomEngine
from src.domain.security.titan import TitanEngine

class BypassService:
    """
    Application Service to orchestrate advanced evasion and bypass techniques.
    Combines Project MEDUSA (Cloaking), Project PHANTOM (Polymorphic Obfuscation),
    and Project TITAN (Structural Evasion).
    """
    
    def __init__(self, medusa: MedusaGuard, phantom: PhantomEngine, titan: TitanEngine):
        self.medusa = medusa
        self.phantom = phantom
        self.titan = titan

    def check_visitor(self, ip: str, ua: str) -> bool:
        """Determines if a visitor should be allowed to see the lure."""
        from src.application.hub import hub
        if hub.config.get("performance_debug_mode", False):
            logging.warning(f"[*] BypassService: [DEBUG_MODE] Allowing visitor {ip} (Medusa Bypassed)")
            return True
        return self.medusa.check(ip, ua)

    def instrument_lure(self, html: str, use_phantom: bool = True, use_titan: bool = False, use_randomization: bool = True) -> str:
        """
        Applies requested bypass instrumentations to a lure's HTML.
        
        Args:
            html: Raw HTML of the lure.
            use_phantom: Whether to use GHOST DOM (JIT Obfuscation).
            use_titan: Whether to use TITAN MODE (Closed Shadow DOM + Canvas).
            use_randomization: Whether to use DOM Randomization.
            
        Returns:
            Instrumented HTML.
        """
        logging.info(f"[*] BypassService: Instrumenting lure (Titan={use_titan}, Phantom={use_phantom}, Random={use_randomization})")
        
        from src.application.hub import hub
        is_turbo = hub.config.get("apex_turbo_enabled", True)
        
        if hub.config.get("performance_debug_mode", False):
            logging.warning("[*] BypassService: [DEBUG_MODE] Returning raw HTML (Bypass Skip)")
            return html
        
        # 1. Randomization (Inner Layer)
        if use_randomization:
            final_html = self.phantom.randomize_dom(final_html)
            
        # 2. TITAN instrumentation (Structural Layer)
        if use_titan:
            # TITAN wraps the content in its own bootloader
            final_html = self.titan.generate_titan_lure(final_html, render_turbo=is_turbo)
        elif use_phantom:
            # PHANTOM is the secondary, less aggressive structural bypass
            encoded_payload = self.phantom.encode_payload(final_html)
            final_html = self.phantom.generate_bootloader(encoded_payload, render_turbo=is_turbo)
            
        return final_html

    def get_status(self) -> Dict[str, Any]:
        """Provides a status summary of bypass engines."""
        return {
            "medusa_blocked_ips_count": len(self.medusa.blocking_ips),
            "phantom_active": True,
            "titan_active": True
        }
