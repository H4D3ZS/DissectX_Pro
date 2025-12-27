import logging
from flask import Blueprint, request, jsonify
from src.application.hub import hub

settings_bp = Blueprint('settings', __name__)

@settings_bp.route('/api/settings', methods=['GET'])
def get_settings():
    """Retrieve all configurable settings."""
    return jsonify(hub.config.all_settings)

@settings_bp.route('/api/settings', methods=['POST'])
def update_settings():
    """Update and persist settings."""
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    updated_count = 0
    for key, value in data.items():
        # Only allow updating known keys to prevent pollution
        if key in hub.config.all_settings:
            hub.config.set(key, value, persist=False)
            updated_count += 1
            
    if updated_count > 0:
        hub.config.save()
        logging.info(f"[*] Settings: Updated {updated_count} configuration keys.")
            
    return jsonify({"status": "success", "settings": hub.config.all_settings})

@settings_bp.route('/api/settings/reset', methods=['POST'])
def reset_settings():
    """Reset settings to environment defaults."""
    if hub.config.reset():
        return jsonify({"status": "success", "message": "Settings reset to defaults."})
    return jsonify({"status": "error", "message": "Failed to reset settings."}), 500
