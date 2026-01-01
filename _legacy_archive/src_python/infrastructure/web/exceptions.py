"""
Project EXCEPTIONS: Custom exception hierarchy for DissectX.
"""

class DissectXError(Exception):
    """Base exception for all DissectX errors."""
    def __init__(self, message: str, code: str = "GENERIC_ERROR"):
        super().__init__(message)
        self.message = message
        self.code = code

class EngineError(DissectXError):
    """Raised when a security engine (Siren, Medusa, etc.) fails."""
    pass

class ConfigurationError(DissectXError):
    """Raised when there is a configuration or environment problem."""
    pass

class ToolExecutionError(DissectXError):
    """Raised when an external tool (nmap, sqlmap) fails to run."""
    pass

class AuthenticationError(DissectXError):
    """Raised when credential validation fails."""
    pass

class ResourceNotFoundError(DissectXError):
    """Raised when a requested resource (report, file) is missing."""
    pass
