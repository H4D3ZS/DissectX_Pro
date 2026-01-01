from flask import Blueprint, request, jsonify
from src.application.hub import hub

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    """Authenticates admin users and issues a JWT token."""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Missing credentials'}), 400
        
    token = hub.auth.login(username, password)
    
    if token:
        return jsonify({'status': 'success', 'token': token, 'user': username})
    
    return jsonify({'error': 'Invalid credentials'}), 401

@auth_bp.route('/api/auth/verify', methods=['POST'])
def verify():
    """Verifies if the current token is valid."""
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith("Bearer "):
         return jsonify({'status': 'invalid'}), 401
         
    token = auth_header.split(" ")[1]
    payload = hub.auth.verify_token(token)
    
    if payload:
        return jsonify({'status': 'valid', 'user': payload['sub']})
        
    return jsonify({'status': 'invalid'}), 401
