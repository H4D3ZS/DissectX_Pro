#!/usr/bin/env python3
"""
CITADEL VPS CONFIGURATOR
========================
Manually triggers the VpsOrchestrator to configure Nginx and SSL.
Usage: sudo python3 configure_vps.py --domain bdobankonline.com.ph
"""
import argparse
import sys
import os
from pathlib import Path

# Add project root to path
sys.path.append(str(Path(__file__).parent.absolute()))

from src.infrastructure.tools.deployable_tools.evilginx_wrapper import VpsOrchestrator

def main():
    parser = argparse.ArgumentParser(description="Configure VPS Nginx/SSL")
    parser.add_argument("--domain", required=True, help="The domain name (e.g. bdobankonline.com.ph)")
    parser.add_argument("--binary", default="./evilginx2/build/evilginx", help="Path to Evilginx binary")
    args = parser.parse_args()

    if os.getuid() != 0:
        print("[!] This script must be run as root (sudo).")
        sys.exit(1)

    print(f"[*] Initializing Citadel VPS Configuration for {args.domain}...")
    
    orchestrator = VpsOrchestrator(args.domain, args.binary)
    orchestrator.setup()
    
    print("[*] Configuration Complete. Nginx should now be proxying calls to Evilginx.")
    print(f"[*] Verify with: curl -v https://{args.domain}")

if __name__ == "__main__":
    main()
