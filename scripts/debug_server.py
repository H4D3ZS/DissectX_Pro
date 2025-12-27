
import sys
import os
import traceback

# Add current dir to path
sys.path.append(os.getcwd())

print("Debug: Starting imports...")
try:
    from src.web.server import WebUIServer, socketio, banner
    print("Debug: Imports successful.")
except Exception as e:
    print(f"Debug: Import failed: {e}")
    traceback.print_exc()
    sys.exit(1)

print("Debug: Running main logic...")
try:
    banner()
    print("Debug: Banner printed.")
    
    print("Debug: Initializing WebUIServer...")
    server = WebUIServer()
    print("Debug: WebUIServer initialized.")
    
    print("Debug: Starting server thread...")
    server.start()
    print("Debug: Server thread started.")
    
    print("Debug: Running SocketIO...")
    socketio.run(server.app, host='0.0.0.0', port=5001, allow_unsafe_werkzeug=True)
except Exception as e:
    print(f"Debug: Crash exception: {e}")
    traceback.print_exc()
