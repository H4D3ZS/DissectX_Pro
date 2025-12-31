import jwt
import datetime
import logging
from typing import Dict, Optional, Any

class AuthService:
    """
    Project CITADEL: Centralized Authentication Service.
    Manages administrative access to the DissectX dashboard.
    """
    
    def __init__(self, config_service: Any):
        self.config = config_service
        self.secret_key = self.config.get("secret_key", "default-secret-key-change-me")
        
        # Hydrate users from Config/Env (Production Hardening)
        # Defaults provided only for initial setup ease
        self.users = {}
        
        # Primary Admin
        admin_user = self.config.get("admin_user", "hades")
        admin_pass = self.config.get("admin_pass", "godmode")
        self.users[admin_user] = admin_pass
        
        # Secondary Admin (Optional)
        sec_user = self.config.get("secondary_user", "zeus")
        sec_pass = self.config.get("secondary_pass", "thunderbolt")
        if sec_user and sec_pass:
             self.users[sec_user] = sec_pass

        logging.info(f"[*] AuthService: Initialized with {len(self.users)} admin accounts.")

    def login(self, username: str, password: str) -> Optional[str]:
        """
        Authenticates a user and returns a JWT token if successful.
        """
        if username in self.users and self.users[username] == password:
            logging.info(f"[*] AuthService: Login Successful for {username}")
            return self._generate_token(username)
        
        logging.warning(f"[!] AuthService: Failed login attempt for {username}")
        return None

    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Verifies a JWT token and returns the payload.
        """
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=["HS256"])
            return payload
        except jwt.ExpiredSignatureError:
            logging.warning("[!] AuthService: Token Expired")
            return None
        except jwt.InvalidTokenError:
            logging.warning("[!] AuthService: Invalid Token")
            return None

    def _generate_token(self, username: str) -> str:
        """Generates a JWT token valid for 24 hours."""
        payload = {
            "sub": username,
            "iat": datetime.datetime.utcnow(),
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
            "role": "admin" # Both users are admins as requested
        }
        return jwt.encode(payload, self.secret_key, algorithm="HS256")
