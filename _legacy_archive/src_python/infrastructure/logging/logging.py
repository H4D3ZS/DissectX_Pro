import logging
from typing import Any, Dict, Optional
from flask_socketio import SocketIO
from src.infrastructure.web.constants import LOG_LEVEL_INFO, LOG_LEVEL_ERROR, LOG_LEVEL_WARNING

class SocketIOHandler(logging.Handler):
    """Custom logging handler that emits records to SocketIO."""
    def __init__(self, socketio: SocketIO, namespace: str = '/'):
        super().__init__()
        self.socketio = socketio
        self.namespace = namespace

    def emit(self, record):
        try:
            msg = self.format(record)
            level = record.levelname
            # Map logging levels to DissectX UI levels via constants
            ui_level = LOG_LEVEL_INFO
            if level in ["ERROR", "CRITICAL"]:
                ui_level = LOG_LEVEL_ERROR
            elif level == "WARNING":
                ui_level = LOG_LEVEL_WARNING
            
            self.socketio.emit('log', {'data': msg, 'level': ui_level}, namespace=self.namespace)
            
            # Auto-sync Phishing Mission state if markers are found in logs
            if "LURE_URL:" in msg or "SPIDERMAN OPERATION ACTIVE" in msg:
                 try:
                    from src.application.hub import hub
                    if "LURE_URL:" in msg:
                        import re
                        match = re.search(r"LURE_URL:\s*(https?://\S+)", msg, re.IGNORECASE)
                        if match:
                            hub.phishing.set_mission_state("active", lure_url=match.group(1).strip())
                    elif "SPIDERMAN OPERATION ACTIVE" in msg:
                        hub.phishing.set_mission_state("active")
                 except Exception as e:
                     # Don't let state sync crash the logger
                     pass
        except Exception:
            self.handleError(record)

class LogManager:
    """Centralizes logging configuration and SocketIO bridging."""
    
    @staticmethod
    def setup_logging(socketio: Optional[SocketIO] = None):
        logger = logging.getLogger()
        logger.setLevel(logging.INFO)
        
        # Formatter
        formatter = logging.Formatter('[%(asctime)s] %(levelname)s: %(message)s', datefmt='%H:%M:%S')
        
        # Console Handler
        console_handler = logging.StreamHandler()
        console_handler.setFormatter(formatter)
        logger.addHandler(console_handler)
        
        # SocketIO Handler
        if socketio:
            sio_handler = SocketIOHandler(socketio)
            sio_handler.setFormatter(logging.Formatter('%(message)s')) # Cleaner for UI
            logger.addHandler(sio_handler)
            
        logging.info("[*] LogManager: Logging system initialized.")

    @staticmethod
    def info(msg: str): logging.info(msg)
    @staticmethod
    def error(msg: str): logging.error(msg)
    @staticmethod
    def warn(msg: str): logging.warning(msg)
    @staticmethod
    def success(msg: str): 
        # Custom level "SUCCESS" would be nice, but for now we just tag it
        logging.info(f"✅ {msg}")
