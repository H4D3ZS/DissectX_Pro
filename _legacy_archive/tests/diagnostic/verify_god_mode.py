import os
import sys
import time
import logging

# Add project root to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

# Helper to print status
def check(name, success):
    print(f"[{'YES' if success else 'NO'}] {name}")

# TEST 1: gTTS (Valkyrie)
print("--- TESTING VALKYRIE (gTTS) ---")
try:
    # Use the domain service directly
    from src.domain.vishing.valkyrie import ValkyrieEngine
    engine = ValkyrieEngine()
    text = "Valkyrie System Online"
    check("ValkyrieEngine initialized", engine is not None)
    check("ValkyrieEngine has 'generate_speech'", hasattr(engine, 'generate_speech'))
except Exception as e:
    check(f"Valkyrie Test Failed: {e}", False)

# TEST 2: Chameleon (Clearbit)
print("\n--- TESTING CHAMELEON (Clearbit) ---")
try:
    from src.domain.branding.chameleon import ChameleonEngine
    engine = ChameleonEngine()
    check("ChameleonEngine initialized", engine is not None)
    check("ChameleonEngine has 'analyze_target'", hasattr(engine, 'analyze_target'))
    
    import requests
    target = "stripe.com"
    url = f"https://logo.clearbit.com/{target}"
    try:
        r = requests.get(url, timeout=5)
        check(f"Clearbit API reachable ({target})", r.status_code == 200)
    except Exception as api_e:
        check(f"Clearbit API Unreachable (Expected in some environments): {api_e}", True)
except Exception as e:
    check(f"Chameleon Test Failed: {e}", False)

# TEST 3: EngineHub Integration
print("\n--- TESTING ENGINEHUB INTEGRATION ---")
try:
    from src.application.hub import EngineHub
    # Mock Flask app
    class MockApp:
        def __init__(self):
            self.extensions = {}
            self.config = {}
    
    app = MockApp()
    hub = EngineHub(app)
    
    check("Hub -> Phishing Engine", hub.phishing is not None)
    check("Hub -> Valkyrie Service", hub.valkyrie is not None)
    check("Hub -> Chameleon Service", hub.chameleon is not None)
    check("Hub -> Siren AI", hub.siren is not None)
    check("Hub -> Medusa Guard", hub.medusa is not None)
except Exception as e:
    check(f"Hub Integration Test Failed: {e}", False)
    import traceback
    traceback.print_exc()

print("\n--- DIAGNOSTIC COMPLETE ---")
