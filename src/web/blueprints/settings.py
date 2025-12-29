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
    
    # 1. Capture State BEFORE update
    try:
        was_vps_active = hub.config.get("vps_bind", False)
        was_ragnarok_active = hub.config.get("ragnarok_enabled", False)
    except:
        was_vps_active = False
        was_ragnarok_active = False

    for key, value in data.items():
        # Only allow updating known keys to prevent pollution
        if key in hub.config.all_settings:
            hub.config.set(key, value, persist=False)
            updated_count += 1
            
    if updated_count > 0:
        hub.config.save()
        logging.info(f"[*] Settings: Updated {updated_count} configuration keys.")
        
        # 2. React to State Changes (Service Lifecycle)
        new_vps_active = hub.config.get("vps_bind", False)
        new_ragnarok_active = hub.config.get("ragnarok_enabled", False)
        
        # A. Evilginx Control (Stop on Disable)
        if was_vps_active and not new_vps_active:
            logging.info("[*] Config: VPS Bind disabled. Stopping Evilginx service...")
            # Find running Evilginx task
            if hub.tool_executor:
                # Iterate safely over copy of keys
                for task_id in list(hub.tool_executor.active_processes.keys()):
                    proc_info = hub.tool_executor.get_status(task_id)
                    if proc_info and proc_info.get("tool") == "evilginx2" and proc_info.get("status") == "RUNNING":
                        if hub.tool_executor.stop_task(task_id):
                             logging.info(f"[+] Service: Evilginx ({task_id}) stopped successfully.")
        
        # B. Ragnarok Control (Log Intent)
        if not was_ragnarok_active and new_ragnarok_active:
             logging.info("[*] Config: RAGNAROK Siphon activated. Payload will be injected in next lure deployment.")
        elif was_ragnarok_active and not new_ragnarok_active:
             logging.info("[*] Config: RAGNAROK Siphon deactivated.")
            
    return jsonify({"status": "success", "settings": hub.config.all_settings})

@settings_bp.route('/api/settings/reset', methods=['POST'])
def reset_settings():
    """Reset settings to environment defaults."""
    if hub.config.reset():
        return jsonify({"status": "success", "message": "Settings reset to defaults."})
    return jsonify({"status": "error", "message": "Failed to reset settings."}), 500
