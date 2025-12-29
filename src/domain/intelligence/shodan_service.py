import shodan
import os
import time

class ShodanService:
    def __init__(self, api_key=None):
        self.api_key = api_key or os.environ.get('SHODAN_API_KEY')
        if not self.api_key:
            # Fallback for dev/testing if not provided, but ideally it should be passsed
            print("[WARNING] No Shodan API Key provided. Shodan features will be disabled.")
            self.api = None
        else:
            try:
                self.api = shodan.Shodan(self.api_key)
                print(f"[INFO] Shodan API initialized with key: {self.api_key[:4]}...")
            except Exception as e:
                print(f"[ERROR] Failed to initialize Shodan: {e}")
                self.api = None

    def search_organization(self, query, limit=10):
        """Search for hosts within an organization or matching a query"""
        if not self.api:
            return {"error": "Shodan API not initialized"}
        
        try:
            # Add 'org:' prefix if it looks like an org name and isn't a complex query
            search_query = query
            if ":" not in query:
                search_query = f'org:"{query}"'
            
            results = self.api.search(search_query, limit=limit)
            return {
                "total": results['total'],
                "matches": [
                    {
                        "ip": match['ip_str'],
                        "port": match['port'],
                        "org": match.get('org', 'Unknown'),
                        "hostnames": match.get('hostnames', []),
                        "vulns": match.get('vulns', []),
                        "location": match.get('location', {}),
                        "product": match.get('product', ''),
                        "version": match.get('version', ''),
                        "data": match.get('data', '')[:200], # Preview of banner
                        "domains": match.get('domains', [])
                    } for match in results['matches']
                ]
            }
        except shodan.APIError as e:
            return {"error": str(e)}

    def search_cve(self, cve_id, query=None, limit=10):
        """Search for a specific CVE, optionally constrained by a query (e.g. org)"""
        if not self.api:
            return {"error": "Shodan API not initialized"}
        
        try:
            search_query = f'vuln:{cve_id}'
            if query:
                if ":" not in query:
                    search_query += f' org:"{query}"'
                else:
                    search_query += f' {query}'
            
            results = self.api.search(search_query, limit=limit)
            return {
                "total": results['total'],
                "matches": [
                    {
                        "ip": match['ip_str'],
                        "port": match['port'],
                        "org": match.get('org', 'Unknown'),
                        "hostnames": match.get('hostnames', []),
                        "os": match.get('os', 'Unknown'),
                        "location": match.get('location', {}),
                        "product": match.get('product', ''),
                        "version": match.get('version', ''),
                        "data": match.get('data', '')[:200],
                        "domains": match.get('domains', [])
                    } for match in results['matches']
                ]
            }
        except shodan.APIError as e:
            error_str = str(e)
            # Broaden check: 'vuln' permissions OR generic connection errors (often timeouts on heavy queries)
            if "filter is only available" in error_str or "vuln" in error_str or "Unable to connect" in error_str:
                try:
                    # Fallback: Plain text search for better compatibility with free/member keys
                    # Smart Dork Mapping for specific CVEs known to DissectX
                    smart_query = None
                    if "CVE-2025-68613" in cve_id.upper():
                        print(f"[INFO] Smart Dork: Mapping {cve_id} to 'product:\"n8n\"'")
                        smart_query = 'product:"n8n"'
                    else:
                        smart_query = f'"{cve_id}"' # Default text search

                    fallback_query = smart_query
                    if query:
                        fallback_query += f' {query}'
                    
                    results = self.api.search(fallback_query, limit=limit)
                    return {
                        "total": results['total'],
                        "matches": [
                            {
                                "ip": match['ip_str'],
                                "port": match['port'],
                                "org": match.get('org', 'Unknown'),
                                "hostnames": match.get('hostnames', []),
                                "os": match.get('os', 'Unknown'),
                                "location": match.get('location', {}),
                                "product": match.get('product', ''),
                                "version": match.get('version', ''),
                                "data": match.get('data', '')[:200],
                                "domains": match.get('domains', []),
                                "note": "Result from text fallback search"
                            } for match in results['matches']
                        ],
                        "warning": "Used text search fallback (API key restricted or connection timeout)"
                    }
                except Exception as fallback_e:
                    return {"error": f"Fallback failed: {str(fallback_e)}"}
            return {"error": error_str}

    def get_host_info(self, ip):
        """Get detailed info about a host including CVEs"""
        if not self.api:
            return {"error": "Shodan API not initialized"}
        
        try:
            host = self.api.host(ip)
            return {
                "ip": host['ip_str'],
                "ports": host['ports'],
                "vulns": host.get('vulns', []),
                "last_update": host.get('last_update', '')
            }
        except shodan.APIError as e:
            return {"error": str(e)}
