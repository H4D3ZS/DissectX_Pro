import os
import time
import logging
from datetime import datetime
from typing import List, Dict, Any, Optional

try:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    REPORTLAB_AVAILABLE = True
except ImportError:
    REPORTLAB_AVAILABLE = False

class CampaignReporter:
    """Project REPORTS: Enterprise C-Level and MITRE Mapping Generator."""
    
    def __init__(self, output_dir: Optional[str] = None):
        """
        Initializes the CampaignReporter.
        
        Args:
            output_dir: Optional directory to save generated reports.
        """
        if not output_dir:
            # __file__ is in src/application/reports.py
            # base_dir should be src/
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.output_dir = os.path.join(base_dir, 'web', 'client', 'public', 'reports')
        else:
            self.output_dir = output_dir
            
        try:
            if not os.path.exists(self.output_dir):
                os.makedirs(self.output_dir, exist_ok=True)
        except Exception as e:
            logging.error(f"CampaignReporter: Failed to create output directory: {e}")

    def generate_pdf(self, creds: List[Dict[str, Any]], attacks: Dict[str, Any]) -> Optional[str]:
        """
        Generates a professional PDF report with MITRE ATT&CK mapping.
        
        Args:
            creds: List of captured credentials.
            attacks: Dictionary of active Zeus attacks.
            
        Returns:
            The relative URL to the generated PDF or None on failure.
        """
        if not REPORTLAB_AVAILABLE:
            logging.warning("CampaignReporter: reportlab not installed, skipping PDF generation.")
            return None
        
        try:
            filename = f"campaign_report_{int(time.time())}.pdf"
            filepath = os.path.join(self.output_dir, filename)
            
            doc = SimpleDocTemplate(filepath, pagesize=letter)
            styles = getSampleStyleSheet()
            story = []
            
            title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=24, textColor=colors.HexColor('#003366'))
            story.append(Paragraph("CONFIDENTIAL // RED TEAM ASSESSMENT", title_style))
            story.append(Spacer(1, 12))
            story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles["Normal"]))
            story.append(Spacer(1, 24))
            
            story.append(Paragraph("1. Executive Summary", styles["Heading2"]))
            summary_text = f"DissectX conducted a simulated social engineering campaign. Total credentials captured: {len(creds)}. Active Zeus attacks: {len(attacks)}."
            story.append(Paragraph(summary_text, styles["Normal"]))
            story.append(Spacer(1, 12))
            
            # MITRE Mapping
            story.append(Paragraph("2. MITRE ATT&CK Mapping", styles["Heading2"]))
            mitre_data = [
                ["T-Code", "Tactic", "Technique", "Status"],
                ["T1566.002", "Initial Access", "Phishing: Spearphishing Link", "SUCCESS" if creds else "PENDING"],
                ["T1110.003", "Credential Access", "Brute Force: Password Spraying (Zeus)", "ACTIVE" if attacks else "IDLE"]
            ]
            t = Table(mitre_data)
            t.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('GRID', (0,0), (-1,-1), 1, colors.black)
            ]))
            story.append(t)
            
            doc.build(story)
            logging.info(f"[*] CampaignReporter: Generated report {filename}")
            return f"/reports/{filename}"
        except Exception as e:
            logging.error(f"CampaignReporter: Error generating PDF: {e}")
            return None
