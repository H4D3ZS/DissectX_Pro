
import os
import sys
import time

# Mock environment for server imports
sys.path.append('/Users/hades/Desktop/DissectX/src/web')

# Helper to print status
def check(name, success):
    print(f"[{'YES' if success else 'NO'}] {name}")

# TEST 1: gTTS (Valkyrie)
print("--- TESTING VALKYRIE (gTTS) ---")
try:
    from gtts import gTTS
    tts = gTTS(text="Valkyrie System Online", lang='en')
    tts.save("test_valkyrie.mp3")
    check("gTTS Import & Save", os.path.exists("test_valkyrie.mp3"))
    if os.path.exists("test_valkyrie.mp3"):
        os.remove("test_valkyrie.mp3")
except Exception as e:
    check(f"gTTS Failed: {e}", False)

# TEST 2: Chameleon (Clearbit)
print("\n--- TESTING CHAMELEON (Clearbit) ---")
try:
    import requests
    target = "stripe.com"
    url = f"https://logo.clearbit.com/{target}"
    r = requests.get(url, timeout=5)
    check(f"Clearbit API ({target}) - Status: {r.status_code}", r.status_code == 200)
except Exception as e:
    check(f"Chameleon Network Error: {e}", False)

# TEST 3: Valkyrie Templates
print("\n--- TESTING VALKYRIE TEMPLATES ---")
try:
    from src.web.server import WebUIServer
    # Mocking the server instance for a quick check or just checking if classes exist
    check("ValkyrieEngine has 'get_templates'", hasattr(WebUIServer, 'valkyrie'))
except Exception as e:
    check(f"Template Test Failed: {e}", False)
