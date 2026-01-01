import os
import signal
import atexit
import logging
from flask import Flask, send_from_directory, send_file, jsonify
from flask_cors import CORS
from src.web.extensions import socketio
from src.application.hub import hub
from src.infrastructure.logging.logging import LogManager

# Import Blueprints
from src.web.blueprints.phisher import phisher_bp
from src.web.blueprints.pentest import pentest_bp
from src.web.blueprints.valkyrie import valkyrie_bp
from src.web.blueprints.mobile import mobile_bp
from src.web.blueprints.reports import reports_bp
from src.web.blueprints.settings import settings_bp
from src.web.blueprints.smishing import smishing_bp
from src.web.blueprints.smishing import smishing_bp
from src.web.blueprints.ragnarok import ragnarok_bp
from src.web.blueprints.auth import auth_bp

def create_app():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    # Adjust client_dist to point to the correct location
    # Root is ../../ so client/dist is at root level or in src/web/client/dist
    client_dist = os.path.abspath(os.path.join(base_dir, 'client', 'dist'))
    
    app = Flask(__name__, static_folder=None)
    app.static_dir = client_dist
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dissectx-dev-key')
    app.config['MAX_CONTENT_LENGTH'] = 1024 * 1024 * 1024
    
    CORS(app, resources={r"/*": {"origins": "*"}})
    
    # Initialize Extensions
    socketio.init_app(app)
    
    # Initialize Logging
    LogManager.setup_logging(socketio)
    
    # Initialize Engines
    hub.init_app(app)
    
    # Register Blueprints
    app.register_blueprint(phisher_bp)
    app.register_blueprint(pentest_bp)
    app.register_blueprint(valkyrie_bp)
    app.register_blueprint(mobile_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(settings_bp)
    app.register_blueprint(smishing_bp)
    app.register_blueprint(ragnarok_bp)
    app.register_blueprint(auth_bp)
    
    # Main React Route
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve(path):
        # HYDRA MULTI-HEAD: Check for Subdomain Campaigns
        from flask import request
        host_lure = hub.phishing.get_campaign_for_subdomain(request.host)
        if host_lure:
            # Serve the specific lure file from public/lures
            # host_lure is relative like "/lures/bdo.html"
            lure_file = host_lure.lstrip('/')
            return send_from_directory(app.static_dir, lure_file)

        if path != "" and os.path.exists(os.path.join(app.static_dir, path)):
            return send_from_directory(app.static_dir, path)
        else:
            index_path = os.path.join(app.static_dir, 'index.html')
            if os.path.exists(index_path):
                return send_file(index_path)
            return "DissectX UI not built. Run 'npm run build' in client directory.", 404

    @app.after_request
    def add_security_headers(response):
        """Project SILENCER: Enforce Anti-AI Headers globally."""
        response.headers['X-Robots-Tag'] = 'noai, noimageai'
        return response

    # Global Error Handling
    from src.infrastructure.web.exceptions import DissectXError
    
    @app.errorhandler(DissectXError)
    def handle_dissectx_error(e):
        logging.error(f"DissectXError [{e.code}]: {e.message}")
        return jsonify({
            "error": e.message,
            "code": e.code,
            "status": "fail"
        }), 400

    @app.errorhandler(Exception)
    def handle_exception(e):
        logging.exception(f"Unhandled Exception: {str(e)}")
        return jsonify({
            "error": "An internal server error occurred",
            "code": "INTERNAL_SERVER_ERROR",
            "status": "error"
        }), 500

    # Shutdown handling
    def handle_shutdown(signum=None, frame=None):
        hub.shutdown()
        # If triggered by a signal, exit
        if signum:
            exit(0)

    atexit.register(handle_shutdown)
    signal.signal(signal.SIGINT, handle_shutdown)
    signal.signal(signal.SIGTERM, handle_shutdown)

    return app

if __name__ == "__main__":
    app = create_app()
    socketio.run(app, host='0.0.0.0', port=5001, debug=True, allow_unsafe_werkzeug=True)
