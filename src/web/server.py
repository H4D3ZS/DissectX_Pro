"""DissectX Server - Modular Shim"""
import os
from src.web.app import create_app
from src.web.extensions import socketio

class WebUIServer:
    """Compatibility shim for the old WebUIServer class"""
    def __init__(self, analysis_results=None):
        self.app = create_app()
        self.socketio = socketio
        self.port = 5001

    def run(self, host='0.0.0.0', port=5001, debug=False):
        self.socketio.run(self.app, host=host, port=port, debug=debug, allow_unsafe_werkzeug=True)

# For direct execution
if __name__ == "__main__":
    server = WebUIServer()
    server.run()
