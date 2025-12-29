import logging
import random
from typing import Dict, Any, List

class CognitivePayloadEngine:
    """Project APEX: Cognitive Trust Anchor (UX Exploitation) Domain Service."""
    
    def __init__(self):
        self.anchors = {
            "microsoft_banner": {
                "html": """
<div style="background: #0078d4; color: white; padding: 10px 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; align-items: center; font-size: 14px; position: fixed; top: 0; left: 0; width: 100%; z-index: 10000;">
    <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" style="height: 18px; filter: brightness(0) invert(1); margin-right: 15px;">
    <span>Account verified: <strong>{email}</strong>. Security policy applied successfully.</span>
</div>
""",
                "css_offset": "margin-top: 40px !important;"
            },
            "google_identity_chrome": {
                "html": """
<div style="position: absolute; top: 10px; right: 20px; display: flex; align-items: center; background: #fff; border: 1px solid #ddd; border-radius: 20px; padding: 5px 15px; font-family: Roboto, Arial; z-index: 10001; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="width: 24px; height: 24px; background: #4285f4; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; margin-right: 10px;">{initial}</div>
    <span style="font-size: 13px; color: #5f6368;">{email}</span>
    <span style="color: #1e8e3e; font-size: 10px; margin-left: 10px;">🛡️ Verified</span>
</div>
""",
                "css_offset": ""
            }
        }

    def inject_trust_anchors(self, html: str, theme: str = "microsoft_banner", context: Dict[str, str] = None) -> str:
        """
        Injects cognitive trust anchors into the HTML.
        
        Args:
            html: Instrumented HTML.
            theme: Trust anchor theme.
            context: Context variables (email, initial, etc.)
            
        Returns:
            HTML with trust anchors.
        """
        logging.info(f"[*] APEX: Injecting cognitive trust anchor: {theme}")
        
        anchor = self.anchors.get(theme)
        if not anchor:
            return html
            
        ctx = context or {"email": "user@example.com", "initial": "U"}
        anchor_html = anchor["html"].format(**ctx)
        
        # Adjust body to prevent overlap
        if anchor["css_offset"]:
            style_tag = f"<style>body {{ {anchor['css_offset']} }}</style>"
            if "</head>" in html:
                html = html.replace("</head>", style_tag + "</head>")
            else:
                html = style_tag + html
                
        if "<body>" in html:
            html = html.replace("<body>", "<body>" + anchor_html)
        else:
            html = anchor_html + html
            
        return html

    def generate_meta_security_modal(self) -> str:
        """Generates a convincer modal for 'Safe Action' redirection."""
        return """
<div id="apex-meta-modal" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10002;display:flex;align-items:center;justify-content:center;">
    <div style="background:white; padding:30px; border-radius:8px; max-width:400px; font-family:sans-serif; text-align:center; box-shadow:0 10px 40px rgba(0,0,0,0.5);">
        <div style="font-size:40px; margin-bottom:15px;">🛡️</div>
        <h3 style="margin:0 0 10px 0;">Security Confirmation Required</h3>
        <p style="color:#666; font-size:14px; line-height:1.5;">To protect your account, please confirm you are accessing this application from a recognized device.</p>
        <button onclick="document.getElementById('apex-meta-modal').style.display='none'" style="background:#0078d4; color:white; border:none; padding:10px 25px; border-radius:4px; cursor:pointer; font-weight:bold; width:100%; margin-top:10px;">Confirm & Proceed</button>
    </div>
</div>
"""
