import unittest
import json
import os
import shutil
from pathlib import Path
from unittest.mock import MagicMock, patch

# Adjust path to import src
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.application.hub import EngineHub, hub
from src.application.phishing import PhishingService
from src.domain.security.security import MedusaGuard, SirenAI
from src.domain.branding.chameleon import ChameleonEngine

class TestDissectXSuite(unittest.TestCase):
    
    def setUp(self):
        """Setup mock environment."""
        self.mock_config = MagicMock()
        self.mock_config.get.side_effect = lambda k, d=None: d
        self.mock_config.all_settings = {}
        
        # Inject into Singleton
        hub.config = self.mock_config
        hub.overlord = MagicMock()
        hub.overlord.instrument_phaas_lure.return_value = "<html>OverlordInstrumented</html>"
        hub.apex = MagicMock()
        hub.apex.apply_apex_tactics.return_value = "<html>ApexInstrumented</html>"
        hub.chameleon = MagicMock() # Will be specifically mocked in chameleon test
        hub.bypass = MagicMock() # Bypass service
        
        # Mocks
        self.cerberus = MagicMock()
        self.hydra = MagicMock()
        self.zeus = MagicMock()
        self.instrumenter = MagicMock()
        self.instrumenter.instrument.return_value = "<html>Instrumented</html>"
        self.bypass = MagicMock()
        self.bypass.instrument_lure.return_value = "<html>Bypassed</html>"
        
        # Initialize Service
        self.phishing = PhishingService(self.cerberus, self.hydra, self.zeus, self.instrumenter)
        self.medusa = MedusaGuard()
        self.medusa.isp_cache = {} # Reset cache
        self.medusa.blocking_ips = set() # Reset blocks
        
        # Temporary Directory for potential file I/O
        self.test_dir = Path("/tmp/dissectx_tests")
        self.test_dir.mkdir(exist_ok=True)
        
    def tearDown(self):
        if self.test_dir.exists():
            shutil.rmtree(self.test_dir)

    @patch("src.domain.security.security.requests.get")
    def test_medusa_ai_blocking(self, mock_get):
        """Regression Test: Verify Project SILENCER blocks AI bots."""
        # Mock ISP check to always succeed (return safe ISP)
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"isp": "Comcast Cable", "countryCode": "US"}
        mock_get.return_value = mock_resp

        ai_bots = ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended']
        for bot in ai_bots:
            # Use unique IP for each bot
            ip = f"1.2.3.{ai_bots.index(bot) + 1}"
            allowed = self.medusa.check(ip=ip, ua=f"Mozilla/5.0 ({bot}/1.0)")
            self.assertFalse(allowed, f"Medusa failed to block {bot}")
            
        # Verify legitimate user (New IP)
        allowed = self.medusa.check(ip="5.6.7.8", ua="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")
        self.assertTrue(allowed, "Medusa blocked legitimate user")

    @patch("src.application.phishing.Path")
    @patch("src.application.phishing.open") # Patch the open within the module
    def test_registry_persistence(self, mock_open, mock_path):
        """Unit Test: Verify Campaign Registry saves/loads."""
        # Setup Mock Path behavior
        # We need Path(__file__).parent... to return a specific mock object that we can assert on
        mock_path_obj = MagicMock()
        mock_path.return_value.parent.parent.parent.__truediv__.return_value = Path("/tmp/reg.json")
        
        # We need to mock the context manager for open
        mock_file = MagicMock()
        mock_open.return_value.__enter__.return_value = mock_file
        
        # Add a campaign
        self.phishing.campaigns = {
            "bdo": {"status": "active", "lure_path": "/lures/bdo.html"}
        }
        
        # Test Save
        self.phishing._save_campaigns()
        
        # Verify json.dump was called
        # Since json.dump writes to the file object, we check if write was called
        # Or better, we trust that open() was called with 'w'
        self.assertTrue(mock_open.called)
        args, _ = mock_open.call_args
        self.assertEqual(str(args[0]), "/tmp/reg.json")
        self.assertEqual(args[1], 'w')
        
    def test_multi_head_routing(self):
        """Unit Test: Verify Hostname -> Campaign resolution."""
        self.phishing.campaigns = {
            "chase": {"lure_path": "/lures/chase.html"},
            "citibank": {"lure_path": "/lures/citi.html"}
        }
        
        # Test Matches
        self.assertEqual(self.phishing.get_campaign_for_subdomain("chase.dissectx.com"), "/lures/chase.html")
        self.assertEqual(self.phishing.get_campaign_for_subdomain("citibank.phish.site"), "/lures/citi.html")
        
        # Test No Match
        self.assertIsNone(self.phishing.get_campaign_for_subdomain("unknown.site.com"))
        
    def test_custom_filename_deployment(self):
        """Regression Test: Verify filename is respected (Bugfix #800)."""
        # Mock file writing
        with patch("builtins.open", MagicMock()) as mock_file:
            # Deploy
            phishing = self.phishing
            phishing._save_campaigns = MagicMock() # safe stub
            # Need to patch Path to allow .exists()
            with patch("src.application.phishing.Path") as mock_path:
                 mock_path.return_value.parent.parent.parent.__truediv__.return_value.parent.exists.return_value = True
                 
                 url = phishing.deploy_custom_lure(
                    "<html>Test</html>", 
                    self.bypass, 
                    filename="login-bdo.html"
                 )
            
            # Verify URL
            self.assertEqual(url, "/login-bdo.html")

    @patch("src.domain.branding.chameleon.requests.get")
    def test_chameleon_adaptation(self, mock_get):
        """Unit Test: Verify CHAMELEON-X asset injection logic."""
        chameleon = ChameleonEngine()
        html = "<html><head></head><body><img id='logo' src='logo.png'><h1>Sign in</h1></body></html>"
        fingerprint = {"company": "Tesla", "city": "Austin", "domain": "tesla.com"}
        
        # Mock Check Response
        mock_get.return_value.status_code = 200
        
        with patch.object(chameleon, 'adapt_lure', side_effect=chameleon.adapt_lure) as mock_method:
             adapted = chameleon.adapt_lure(html, fingerprint)
             
             # Verify Injections
             self.assertIn("logo.clearbit.com/tesla.com", adapted)
             self.assertIn("source.unsplash.com", adapted)
             # self.assertIn("Sign in to Tesla", adapted) # Javascript inject might not be easily regexable in raw HTML string depending on implementation
             self.assertIn("Sign in to Tesla", adapted)


if __name__ == '__main__':
    unittest.main()
