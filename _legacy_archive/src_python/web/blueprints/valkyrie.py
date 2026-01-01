import logging
from flask import Blueprint, request, jsonify
from src.application.hub import hub
from src.infrastructure.web.decorators import validate_json

valkyrie_bp = Blueprint('valkyrie', __name__)

@valkyrie_bp.route('/api/valkyrie/templates', methods=['GET'])
def get_templates():
    """Retrieve available vishing templates."""
    return jsonify(hub.valkyrie.get_templates())

@valkyrie_bp.route('/api/valkyrie/voices', methods=['GET'])
def list_voices():
    """List available voices for speech generation."""
    return jsonify(hub.valkyrie.list_voices())

@valkyrie_bp.route('/api/valkyrie/generate', methods=['POST'])
@validate_json(['text'])
def generate_vishing():
    """Generate speech from text using the Valkyrie Engine."""
    data = request.json
    text = data.get('text')
    voice_id = data.get('voice_id', 'google_en')
    
    try:
        audio_url = hub.valkyrie.generate_speech(text, voice_id)
        if audio_url:
            logging.info(f"[*] Valkyrie: Generated speech for voice {voice_id}")
            return jsonify({'status': 'success', 'audio_url': audio_url})
        return jsonify({'error': 'Generation failed'}), 500
    except Exception as e:
        logging.error(f"Valkyrie Blueprint Error: {e}")
        return jsonify({'error': 'Internal server error'}), 500
