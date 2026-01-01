import logging
from flask import Blueprint, request, jsonify
from src.application.hub import hub

mobile_bp = Blueprint('mobile', __name__)

@mobile_bp.route('/api/mobile/upload', methods=['POST'])
def mobile_upload():
    """Endpoint for uploading mobile application binaries (APKs)."""
    if 'file' not in request.files:
        return jsonify({'error': 'No file'}), 400
    file = request.files['file']
    
    # Simplified save logic
    save_path = f"/tmp/{file.filename}"
    try:
        file.save(save_path)
        logging.info(f"[*] Mobile: File uploaded to {save_path}")
        return jsonify({'status': 'success', 'path': save_path, 'filename': file.filename})
    except Exception as e:
        logging.error(f"Mobile Upload Failed: {e}")
        return jsonify({'error': 'Upload failed'}), 500

@mobile_bp.route('/api/mobile/analyze', methods=['POST'])
def mobile_analyze():
    """Triggers static analysis on a previously uploaded APK."""
    data = request.json
    apk_path = data.get('path')
    if not apk_path:
        return jsonify({'error': 'Missing path'}), 400
    
    decode_res = hub.mobile.decode_apk(apk_path)
    jadx_res = hub.mobile.decompile_with_jadx(apk_path)
    files = hub.mobile.list_files(jadx_res.get('output_dir')) if jadx_res.get('status') == 'success' else []
    
    return jsonify({'decode': decode_res, 'decompilation': jadx_res, 'files': files})

@mobile_bp.route('/api/mobile/frida/devices', methods=['GET'])
def mobile_frida_devices():
    """Lists connected devices available for dynamic Frida analysis."""
    return jsonify({'devices': hub.mobile.list_frida_devices()})
