from typing import Dict, List, Any
from .models import TargetType, TechnologyStack

class IntelligentDecisionEngine:
    """AI-powered tool selection and parameter optimization engine"""

    def __init__(self):
        self.tool_effectiveness = self._initialize_tool_effectiveness()
        self.technology_signatures = self._initialize_technology_signatures()
        self.attack_patterns = self._initialize_attack_patterns()
        self._use_advanced_optimizer = True  # Enable advanced optimization by default

    def _initialize_tool_effectiveness(self) -> Dict[str, Dict[str, float]]:
        """Initialize tool effectiveness ratings for different target types"""
        return {
            TargetType.WEB_APPLICATION.value: {
                "nmap": 0.8,
                "gobuster": 0.9,
                "nuclei": 0.95,
                "nikto": 0.85,
                "sqlmap": 0.95,
                "ffuf": 0.9,
                "feroxbuster": 0.85,
                "quick_scan": 0.98,
                "recon": 0.92,
                "sublist3r": 0.85,
                "cloud_recon": 0.82,
                "osint": 0.75,
                "dns_audit": 0.8,
                "ssl_audit": 0.85,
                "wafw00f": 0.88,
                "pivoting": 0.7,
                "cloud_escape": 0.72,
                "xss": 0.93,
                "sql_injection": 0.96,
                "command_injection": 0.97,
                "traversal": 0.91,
                "nosql_injection": 0.88,
                "ssti": 0.92,
                "xxe": 0.94,
                "prototype_pollution": 0.89,
                "ldap_injection": 0.85,
                "graphql_injection": 0.9,
                "csrf": 0.88,
                "ssrf": 0.95,
                "cors": 0.86,
                "brute_force": 0.9,
                "oauth": 0.87,
                "jwt": 0.92,
                "session_audit": 0.85,
                "mfa_bypass": 0.88,
                "race_condition": 0.9,
                "idor": 0.96,
                "price_tamper": 0.85,
                "logic_drain": 0.8,
                "reset_leak": 0.88,
                "file_upload": 0.91,
                "websocket": 0.86,
                "cache_poisoning": 0.92,
                "api": 0.9,
                "ml_exploitation": 0.88,
                "headless": 0.93,
                "deserialization": 0.95,
                "request_smuggling": 0.94,
                "zero_day": 0.85,
                "timing_audit": 0.82,
                "katana": 0.88,
                "httpx": 0.85,
                "wpscan": 0.95,
                "burpsuite": 0.9,
                "dirsearch": 0.87,
                "gau": 0.82,
                "waybackurls": 0.8,
                "arjun": 0.9,
                "paramspider": 0.85,
                "x8": 0.88,
                "jaeles": 0.92,
                "dalfox": 0.93,
                "anew": 0.7,
                "qsreplace": 0.75,
                "uro": 0.7,
                # Weaponized Exploits
                "react2shell": 0.99, # Critical RCE
                "n8n_rce": 0.99,      # Critical RCE
                "n8n_scanner": 0.99   # Safe Detection
            },
            TargetType.NETWORK_HOST.value: {
                "nmap": 0.95,
                "nmap-advanced": 0.97,  # Enhanced Nmap with NSE scripts
                "masscan": 0.92,  # Enhanced with intelligent rate limiting
                "rustscan": 0.9,  # Ultra-fast scanning
                "autorecon": 0.95,  # Comprehensive automated recon
                "enum4linux": 0.8,
                "enum4linux-ng": 0.88,  # Enhanced version
                "smbmap": 0.85,
                "rpcclient": 0.82,
                "nbtscan": 0.75,
                "arp-scan": 0.85,  # Great for network discovery
                "responder": 0.88,  # Excellent for credential harvesting
                "hydra": 0.8,
                "netexec": 0.85,
                "amass": 0.7
            },
            TargetType.API_ENDPOINT.value: {
                "nuclei": 0.9,
                "ffuf": 0.85,
                "arjun": 0.95,  # Excellent for API parameter discovery
                "paramspider": 0.88,
                "httpx": 0.9,  # Great for API probing
                "x8": 0.92,  # Excellent for hidden parameters
                "katana": 0.85,  # Good for API endpoint discovery
                "jaeles": 0.88,
                "postman": 0.8
            },
            TargetType.CLOUD_SERVICE.value: {
                "prowler": 0.95,  # Excellent for AWS security assessment
                "scout-suite": 0.92,  # Great for multi-cloud assessment
                "cloudmapper": 0.88,  # Good for AWS network visualization
                "pacu": 0.85,  # AWS exploitation framework
                "trivy": 0.9,  # Excellent for container scanning
                "clair": 0.85,  # Good for container vulnerability analysis
                "kube-hunter": 0.9,  # Excellent for Kubernetes penetration testing
                "kube-bench": 0.88,  # Great for CIS benchmarks
                "docker-bench-security": 0.85,  # Good for Docker security
                "falco": 0.87,  # Great for runtime monitoring
                "checkov": 0.9,  # Excellent for IaC scanning
                "terrascan": 0.88  # Great for IaC security
            },
            TargetType.BINARY_FILE.value: {
                "ghidra": 0.95,  # Excellent for comprehensive analysis
                "radare2": 0.9,  # Great for reverse engineering
                "gdb": 0.85,
                "gdb-peda": 0.92,  # Enhanced debugging
                "angr": 0.88,  # Excellent for symbolic execution
                "pwntools": 0.9,  # Great for exploit development
                "ropgadget": 0.85,
                "ropper": 0.88,  # Enhanced gadget searching
                "one-gadget": 0.82,  # Specific to libc
                "libc-database": 0.8,  # Specific to libc identification
                "checksec": 0.75,
                "strings": 0.7,
                "objdump": 0.75,
                "binwalk": 0.8,
                "pwninit": 0.85  # Recommended for exploit environment initialization
            }
        }

    def _initialize_technology_signatures(self) -> Dict[str, Dict[str, List[str]]]:
        """Initialize technology detection signatures"""
        return {
            "headers": {
                TechnologyStack.APACHE.value: ["Apache", "apache"],
                TechnologyStack.NGINX.value: ["nginx", "Nginx"],
                TechnologyStack.IIS.value: ["Microsoft-IIS", "IIS"],
                TechnologyStack.PHP.value: ["PHP", "X-Powered-By: PHP"],
                TechnologyStack.NODEJS.value: ["Express", "X-Powered-By: Express"],
                TechnologyStack.PYTHON.value: ["Django", "Flask", "Werkzeug"],
                TechnologyStack.JAVA.value: ["Tomcat", "JBoss", "WebLogic"],
                TechnologyStack.DOTNET.value: ["ASP.NET", "X-AspNet-Version"]
            },
            "content": {
                TechnologyStack.WORDPRESS.value: ["wp-content", "wp-includes", "WordPress"],
                TechnologyStack.DRUPAL.value: ["Drupal", "drupal", "/sites/default"],
                TechnologyStack.JOOMLA.value: ["Joomla", "joomla", "/administrator"],
                TechnologyStack.REACT.value: ["React", "react", "__REACT_DEVTOOLS"],
                TechnologyStack.ANGULAR.value: ["Angular", "angular", "ng-version"],
                TechnologyStack.VUE.value: ["Vue", "vue", "__VUE__"]
            },
            "ports": {
                TechnologyStack.APACHE.value: [80, 443, 8080, 8443],
                TechnologyStack.NGINX.value: [80, 443, 8080],
                TechnologyStack.IIS.value: [80, 443, 8080],
                TechnologyStack.NODEJS.value: [3000, 8000, 8080, 9000]
            }
        }

    def _initialize_attack_patterns(self) -> Dict[str, List[Dict[str, Any]]]:
        """Initialize common attack patterns for different scenarios"""
        return {
            "web_reconnaissance": [
                {"tool": "quick_scan", "priority": 1, "params": {"mode": "passive"}},
                {"tool": "recon", "priority": 2},
                {"tool": "nmap", "priority": 3, "params": {"scan_type": "-sV -sC", "ports": "80,443,8080,8443"}},
                {"tool": "httpx", "priority": 4, "params": {"probe": True, "tech_detect": True}},
                {"tool": "sublist3r", "priority": 5},
                {"tool": "waybackurls", "priority": 6},
                {"tool": "nuclei", "priority": 7, "params": {"severity": "critical,high", "tags": "tech"}},
            ],
            "vulnerability_assessment": [
                {"tool": "nuclei", "priority": 1, "params": {"severity": "critical,high"}},
                {"tool": "xss", "priority": 2},
                {"tool": "sql_injection", "priority": 3},
                {"tool": "ssrf", "priority": 4},
                {"tool": "command_injection", "priority": 5},
                {"tool": "idor", "priority": 6},
                {"tool": "nikto", "priority": 7},
            ],
            "identity_audit": [
                {"tool": "jwt", "priority": 1},
                {"tool": "oauth", "priority": 2},
                {"tool": "cors", "priority": 3},
                {"tool": "csrf", "priority": 4},
                {"tool": "brute_force", "priority": 5},
            ],
            "api_security": [
                {"tool": "api", "priority": 1},
                {"tool": "graphql_injection", "priority": 2},
                {"tool": "jwt", "priority": 3},
                {"tool": "websocket", "priority": 4},
            ],
            "weaponized_exploitation": [
                {"tool": "react2shell", "priority": 1, "params": {"auto_confirm": True}},
                {"tool": "n8n_rce", "priority": 1, "params": {"auto_confirm": True}},
                {"tool": "nuclei", "priority": 2, "params": {"template-id": ["cve-2025-55182", "cve-2025-68613"]}},
            ]
            # ... (truncated for brevity, can add more as needed)
        }
    
    def recommend_tools(self, target_type: TargetType) -> List[Dict[str, Any]]:
        """Recommend tools based on target type"""
        if target_type.value in self.tool_effectiveness:
            tools = self.tool_effectiveness[target_type.value]
            # Sort by effectiveness desc
            sorted_tools = sorted(tools.items(), key=lambda x: x[1], reverse=True)
            return [{"name": name, "effectiveness": score} for name, score in sorted_tools]
        return []

