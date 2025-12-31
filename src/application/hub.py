import os
import logging
from pathlib import Path

# Domain Layer Imports
from src.domain.security.security import SirenAI, MedusaGuard
from src.domain.security.phantom import PhantomEngine
from src.domain.security.titan import TitanEngine
from src.domain.phishing.bitb import BitBEngine
from src.domain.phishing.tycoon import TycoonEngine
from src.domain.phishing.whisper import WhisperEngine
from src.domain.phishing.rotation import LighthouseRotator
from src.domain.phishing.reality_fork import RealityForkEngine
from src.domain.phishing.cognitive import CognitivePayloadEngine
from src.domain.phishing.identity_drift import IdentityDriftService
from src.domain.phishing.smishing import SmishingEngine
from src.domain.phishing.phishing_domain import CerberusValidator, HydraEngine, ZeusEngine
from src.domain.phishing.instrumentation import LureInstrumenter
from src.domain.phishing.ragnarok import RagnarokEngine
from src.domain.vishing.valkyrie import ValkyrieEngine
from src.domain.branding.chameleon import ChameleonEngine
from src.domain.intelligence.engine import IntelligentDecisionEngine
from src.domain.vulnerability.scanner import VulnChainScanner
from src.domain.mobile.engine_domain import MobileEngine
from src.domain.mobile.ragnarok_exploit import AndroidExploitEngine

from src.application.phishing import PhishingService
from src.application.bypass import BypassService
from src.application.overlord import OverlordService
from src.application.apex import ApexService
from src.domain.security.auth import AuthService

# Application Layer Imports
from src.application.reports import CampaignReporter
from src.application.pentest import PentestService
from src.application.config import ConfigService

# Infrastructure Layer Imports
from src.infrastructure.tools.executor import ToolExecutor

class EngineHub:
    """Manages the lifecycle and access to all DissectX security engines."""
    
    def __init__(self, app=None):
        self.initialized = False
        # Engines
        self.hexstrike = None
        self.vulnchain = None
        self.siren = None
        self.medusa = None
        self.cerberus = None
        self.hydra = None
        self.zeus = None
        self.valkyrie = None
        self.chameleon = None
        self.reporter = None
        self.pentest = None
        self.config = None
        self.tool_executor = None
        self.smishing = None
        self.mobile = None
        self.phishing = None
        self.instrumenter = None
        self.phantom = None
        self.titan = None
        self.bitb = None
        self.tycoon = None
        self.whisper = None
        self.lighthouse = None
        self.reality_fork = None
        self.cognitive = None
        self.drift = None
        self.bypass = None
        self.overlord = None
        self.apex = None
        self.ragnarok = None
        self.android_exploit = None
        self.auth = None
        
        if app is not None:
            self.init_app(app)

    def init_app(self, app):
        """Initializes engines with the Flask application context."""
        if self.initialized:
            return
            
        # Register extension
        if not hasattr(app, 'extensions'):
            app.extensions = {}
        app.extensions['dissectx_hub'] = self
        
        from src.web.extensions import socketio
        
        self.config = ConfigService()
        self.hexstrike = IntelligentDecisionEngine()
        self.vulnchain = VulnChainScanner(socketio)
        self.siren = SirenAI()
        self.medusa = MedusaGuard()
        self.cerberus = CerberusValidator()
        self.hydra = HydraEngine()
        self.zeus = ZeusEngine(self.cerberus, socketio)
        self.valkyrie = ValkyrieEngine()
        self.chameleon = ChameleonEngine()
        self.instrumenter = LureInstrumenter()
        
        # Analysis Layer (Moved up for dependency injection)
        from src.domain.analysis.engine import AnalysisEngine
        self.analysis = AnalysisEngine()

        self.phishing = PhishingService(self.cerberus, self.hydra, self.zeus, self.instrumenter, self.analysis)
        self.phishing.restore_state(self.config)
        self.phantom = PhantomEngine()
        self.titan = TitanEngine()
        self.bitb = BitBEngine()
        self.tycoon = TycoonEngine()
        self.whisper = WhisperEngine()
        self.lighthouse = LighthouseRotator()
        self.reality_fork = RealityForkEngine()
        self.cognitive = CognitivePayloadEngine()
        self.drift = IdentityDriftService()
        self.bypass = BypassService(self.medusa, self.phantom, self.titan)
        self.overlord = OverlordService(self.bitb, self.tycoon, self.whisper)
        self.apex = ApexService(self.reality_fork, self.cognitive, self.drift)
        self.ragnarok = RagnarokEngine()
        self.android_exploit = AndroidExploitEngine()
        self.smishing = SmishingEngine(self.config.all_settings)
        self.auth = AuthService(self.config)
        
        # Paths - Blueprints are in src/web/blueprints, hub is in src/application
        # base_dir should be project root
        app_base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        reports_dir = os.path.join(app_base, 'web', 'client', 'public', 'reports')
        self.reporter = CampaignReporter(reports_dir)
        
        self.tool_executor = ToolExecutor()
        self.pentest = PentestService(self.tool_executor, socketio, self.config.scans_dir)
        # Analysis Layer
        self.tool_executor = ToolExecutor()
        self.pentest = PentestService(self.tool_executor, socketio, self.config.scans_dir)
        
        self.initialized = True
        logging.info("[*] EngineHub: All security engines initialized via extension.")

    def shutdown(self):
        """Perform graceful shutdown of all engines and processes."""
        if not self.initialized:
            return
            
        logging.info("[*] EngineHub: Shutting down security engines...")
        
        if self.zeus:
            # Stop all active Zeus attacks
            status = self.zeus.get_status()
            for attack_id in status:
                self.zeus.stop_attack(attack_id)
                
        if self.tool_executor:
            # Kill any remaining subprocesses
            active_tasks = list(self.tool_executor.active_processes.keys())
            for task_id in active_tasks:
                self.tool_executor.stop_task(task_id)
                
        self.initialized = False
        logging.info("[*] EngineHub: Shutdown complete.")

# Global instance for easy access, but preferred via app extensions
hub = EngineHub()
