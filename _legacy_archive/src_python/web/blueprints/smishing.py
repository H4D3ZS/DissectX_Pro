import logging
from flask import Blueprint, request, jsonify
from src.application.hub import hub
from src.infrastructure.web.decorators import validate_json

smishing_bp = Blueprint('smishing', __name__)

@smishing_bp.route('/api/smishing/broadcast', methods=['POST'])
@validate_json(['provider', 'numbers', 'message'])
def smishing_broadcast():
    """Triggers an SMS broadcast using the defined provider."""
    data = request.json
    provider = data.get('provider')
    numbers = data.get('numbers', [])
    message = data.get('message')
    
    # If numbers is a string (comma separated), split it
    if isinstance(numbers, str):
        numbers = [n.strip() for n in numbers.replace(',', '\n').split('\n') if n.strip()]

    try:
        results = hub.smishing.send_broadcast(provider, numbers, message)
        logging.info(f"[*] Smishing Blueprint: Broadcast triggered via {provider}")
        return jsonify(results)
    except Exception as e:
        logging.error(f"Smishing Blueprint Error: {e}")
        return jsonify({'error': str(e)}), 500
