"""
Project DECORATORS: Utility decorators for request validation and security.
"""
from functools import wraps
from flask import request
from .exceptions import DissectXError

def validate_json(required_fields: list):
    """
    Decorator to validate that the incoming request has the required JSON fields.
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                raise DissectXError("Request must be JSON", code="INVALID_CONTENT_TYPE")
            
            data = request.json
            missing = [field for field in required_fields if field not in data]
            
            if missing:
                raise DissectXError(f"Missing required fields: {', '.join(missing)}", code="MISSING_PARAMETERS")
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator

def require_auth(f):
    """
    Decorator to protect routes with JWT authentication.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        from src.application.hub import hub # Local import to avoid cycle
        
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
             raise DissectXError("Missing or invalid Authorization header", code="UNAUTHORIZED", status_code=401)
        
        token = auth_header.split(" ")[1]
        payload = hub.auth.verify_token(token)
        
        if not payload:
             raise DissectXError("Token expired or invalid", code="UNAUTHORIZED", status_code=401)
             
        return f(*args, **kwargs)
    return decorated_function
