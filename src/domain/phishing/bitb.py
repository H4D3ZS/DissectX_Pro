import logging
import base64
from typing import Dict, Any, Optional

class BitBEngine:
    """Project OVERLORD: Browser-in-the-Browser (BitB) UI Deception Engine."""
    
    def __init__(self):
        self.themes = {
            "microsoft": {
                "title": "Sign in to your account",
                "bg_color": "#fff",
                "logo": "https://logodix.com/logo/803929.png"
            },
            "google": {
                "title": "Sign in - Google Accounts",
                "bg_color": "#fff",
                "logo": "https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png"
            }
        }

    def generate_bitb_wrapper(self, inner_html: str, theme_name: str = "microsoft", fake_url: str = "https://login.microsoftonline.com") -> str:
        """
        Wraps a phishing lure inside a fake browser window UI.
        
        Args:
            inner_html: The actual phishing content.
            theme_name: UI theme (microsoft, google).
            fake_url: The fake URL to show in the spoofed address bar.
            
        Returns:
            BitB-instrumented HTML.
        """
        logging.info(f"[*] BitB: Wrapping lure with {theme_name} theme...")
        
        theme = self.themes.get(theme_name.lower(), self.themes["microsoft"])
        
        return f"""
<!DOCTYPE html>
<html>
<head>
    <title>{theme['title']}</title>
    <style>
        body, html {{ margin: 0; padding: 0; width: 100%; height: 100%; background: #f0f0f0; font-family: 'Segoe UI', Arial, sans-serif; overflow: hidden; }}
        
        /* The Fake Window Container */
        #bitb-window {{
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            width: 90%; max-width: 1000px;
            height: 85%;
            background: #fff;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border: 1px solid #ccc;
        }}

        /* Browser Chrome */
        #bitb-header {{
            height: 40px;
            background: #eef2f5;
            border-bottom: 1px solid #ccc;
            display: flex;
            align-items: center;
            padding: 0 15px;
            justify-content: space-between;
        }}

        .window-controls {{ display: flex; gap: 8px; }}
        .dot {{ width: 12px; height: 12px; border-radius: 50%; background: #ccc; }}
        .dot.red {{ background: #ff5f56; }}
        .dot.yellow {{ background: #ffbd2e; }}
        .dot.green {{ background: #27c93f; }}

        #bitb-url-bar {{
            flex: 1;
            margin: 0 20px;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 20px;
            height: 28px;
            display: flex;
            align-items: center;
            padding: 0 15px;
            font-size: 13px;
            color: #555;
            overflow: hidden;
        }}
        .secure-lock {{ color: #27c93f; margin-right: 8px; font-size: 10px; }}

        /* The Content Area */
        #bitb-content {{ flex: 1; position: relative; width: 100%; height: 100%; }}
        iframe#inner-lure {{ border: none; width: 100%; height: 100%; }}
    </style>
</head>
<body>
    <div id="bitb-window">
        <div id="bitb-header">
            <div class="window-controls">
                <div class="dot red"></div>
                <div class="dot yellow"></div>
                <div class="dot green"></div>
            </div>
            <div id="bitb-url-bar">
                <span class="secure-lock">🔒</span> {fake_url}
            </div>
            <div style="width: 50px;"></div>
        </div>
        <div id="bitb-content">
            <iframe id="inner-lure" src="about:blank"></iframe>
        </div>
    </div>

    <script>
        const innerContent = `{base64.b64encode(inner_html.encode()).decode()}`;
        const decoded = atob(innerContent);
        const iframe = document.getElementById('inner-lure');
        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write(decoded);
        doc.close();
    </script>
</body>
</html>
"""
