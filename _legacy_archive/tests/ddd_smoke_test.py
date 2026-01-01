"""System-wide smoke test to verify DDD architecture integrity"""
import os
import sys
import logging

# Add project root to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

def run_smoke_test():
    logging.basicConfig(level=logging.INFO)
    print("[*] Starting DissectX DDD Smoke Test...")
    
    try:
        print("[*] Testing Application Layer imports...")
        from src.application.hub import EngineHub
        from src.application.pentest import PentestService
        from src.application.reports import CampaignReporter
        print("[+] Application Layer imports successful.")
        
        print("[*] Testing Domain Layer initialization...")
        # Mocking Flask app for EngineHub initialization
        class MockApp:
            def __init__(self):
                self.extensions = {}
                self.config = {}
        
        app = MockApp()
        hub = EngineHub(app)
        
        # Verify core engines are initialized
        engines = [
            ("Intelligence", hub.hexstrike),
            ("Vulnerability", hub.vulnchain),
            ("Phishing", hub.phishing),
            ("Mobile", hub.mobile),
            ("Analysis", hub.analysis),
            ("Siren", hub.siren),
            ("Medusa", hub.medusa)
        ]
        
        for name, engine in engines:
            if engine is not None:
                print(f"[+] {name} Engine: Initialized.")
            else:
                print(f"[!] {name} Engine: FAILED to initialize.")
                return False
                
        print("[*] Testing Infrastructure Layer...")
        from src.infrastructure.tools.executor import ToolExecutor
        from src.infrastructure.web.constants import TOOL_PATHS
        print("[+] Infrastructure Layer verification successful.")
        
        print("\n[SUCCESS] DissectX DDD Architecture is verified and functional.")
        return True
        
    except Exception as e:
        print(f"\n[FAILURE] Smoke test failed with error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = run_smoke_test()
    sys.exit(0 if success else 1)
