import os
import json
import logging
from pathlib import Path
from typing import Any, Dict, Optional
from dotenv import load_dotenv

class ConfigService:
    """Manages all DissectX configuration, including environment variables and persistent settings."""
    
    def __init__(self, config_path: Optional[str] = None):
        """
        Initializes the ConfigService.
        
        Args:
            config_path: Optional path to the persistent config file.
        """
        load_dotenv()
        self.config_path = Path(config_path) if config_path else Path.home() / ".dissectx" / "config.json"
        
        try:
            self.config_path.parent.mkdir(parents=True, exist_ok=True)
        except Exception as e:
            logging.error(f"ConfigService: Failed to create config directory: {e}")
        
        # Default Settings from Environment
        self._settings: Dict[str, Any] = {
            "elevenlabs_api_key": os.getenv("ELEVENLABS_API_KEY", ""),
            "openai_api_key": os.getenv("OPENAI_API_KEY", ""),
            "secret_key": os.getenv("SECRET_KEY", "dissectx-default-secret"),
            "port": int(os.getenv("PORT", 5001)),
            "medusa_enabled": False,
            "siren_enabled": False,
            "vps_bind": False,
            "local_dev": False,
            "strict_stealth": False,
            "hydra_enabled": False,
            "ghost_dom_enabled": False,
            "titan_mode_enabled": False,
            "bitb_enabled": False,
            "tycoon_enabled": False,
            "whisper_enabled": False,
            "apex_enabled": False,
            "apex_reality_fork": False,
            "apex_trust_anchors": False,
            "apex_meta_modal": False,
            "apex_identity_drift": False,
            "twilio_sid": "",
            "twilio_token": "",
            "twilio_sender": "",
            "semaphore_apikey": "",
            "semaphore_sender": "SEMAPHORE",
            "custom_domain": "",
            "socks5_proxy": "",
            "scans_dir": os.getenv("SCANS_DIR", "scans"),
            "proxy_url": os.getenv("PROXY_URL", ""),
            "tunnel_enabled": False,
            "performance_debug_mode": False,
            "apex_turbo_enabled": True,
            "telegram_bot_token": "",
            "telegram_chat_id": "",
            "target_country": "", 
            "blocked_isps": []
        }
        
        self.load()

    def load(self) -> None:
        """Loads persistent settings from the configuration file."""
        if self.config_path.exists():
            try:
                with open(self.config_path, 'r', encoding='utf-8') as f:
                    disk_settings = json.load(f)
                    self._settings.update(disk_settings)
                logging.info(f"[*] ConfigService: Settings loaded from {self.config_path}")
            except Exception as e:
                logging.error(f"ConfigService: Failed to load config from {self.config_path}: {e}")

    def save(self) -> bool:
        """
        Persists current settings to the configuration file.
        
        Returns:
            True if saved successfully, False otherwise.
        """
        try:
            with open(self.config_path, 'w', encoding='utf-8') as f:
                json.dump(self._settings, f, indent=4)
            return True
        except Exception as e:
            logging.error(f"ConfigService: Failed to save config to {self.config_path}: {e}")
            return False

    def get(self, key: str, default: Any = None) -> Any:
        """Retrieves a configuration value."""
        return self._settings.get(key, default)

    def set(self, key: str, value: Any, persist: bool = True) -> bool:
        """
        Updates a configuration value.
        
        Args:
            key: The configuration key.
            value: The new value.
            persist: Whether to save to disk immediately.
            
        Returns:
            True if update (and optional save) was successful.
        """
        self._settings[key] = value
        if persist:
            return self.save()
        return True

    def reset(self) -> bool:
        """Resets settings to environment defaults by deleting the config file."""
        try:
            if self.config_path.exists():
                self.config_path.unlink()
            # Restore defaults from env (simplified re-init)
            self._settings = {
                "elevenlabs_api_key": os.getenv("ELEVENLABS_API_KEY", ""),
                "openai_api_key": os.getenv("OPENAI_API_KEY", ""),
                "secret_key": os.getenv("SECRET_KEY", "dissectx-default-secret"),
                "port": int(os.getenv("PORT", 5001)),
                "medusa_enabled": False,
                "siren_enabled": False,
                "vps_bind": False,
                "local_dev": False,
                "strict_stealth": False,
                "hydra_enabled": False,
                "ghost_dom_enabled": False,
                "titan_mode_enabled": False,
                "bitb_enabled": False,
                "tycoon_enabled": False,
                "whisper_enabled": False,
                "apex_enabled": False,
                "apex_reality_fork": False,
                "apex_trust_anchors": False,
                "apex_meta_modal": False,
                "apex_identity_drift": False,
                "twilio_sid": "",
                "twilio_token": "",
                "twilio_sender": "",
                "semaphore_apikey": "",
                "semaphore_sender": "SEMAPHORE",
                "custom_domain": "",
                "socks5_proxy": "",
                "scans_dir": os.getenv("SCANS_DIR", "scans"),
                "proxy_url": os.getenv("PROXY_URL", ""),
                "telegram_bot_token": "",
                "telegram_chat_id": "",
                "target_country": "", 
                "blocked_isps": []
            }
            logging.info("[*] ConfigService: Settings reset to defaults.")
            return True
        except Exception as e:
            logging.error(f"ConfigService: Failed to reset config: {e}")
            return False

    @property
    def all_settings(self) -> Dict[str, Any]:
        """Returns a copy of all current settings."""
        return self._settings.copy()

    @property
    def scans_dir(self) -> str: return self.get("scans_dir", "scans")
    @property
    def openai_api_key(self) -> str: return self.get("openai_api_key", "")
    @property
    def elevenlabs_api_key(self) -> str: return self.get("elevenlabs_api_key", "")
