#!/usr/bin/env python3
"""
DissectX Pro - Main Entry Point
Handles CLI orchestration and Web UI startup.
"""
import sys
import argparse
import logging
from src.web.server import WebUIServer

def setup_logging():
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(message)s',
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )

def main():
    parser = argparse.ArgumentParser(description="DissectX Pro - Advanced Security Framework")
    parser.add_argument("--web", action="store_true", help="Start the Web Interface")
    parser.add_argument("--port", type=int, default=5001, help="Port for Web Interface")
    parser.add_argument("--debug", action="store_true", help="Enable debug mode")
    
    args = parser.parse_args()
    setup_logging()

    if args.web:
        logging.info("🚀 Starting DissectX Web Interface...")
        server = WebUIServer()
        server.run(host='0.0.0.0', port=args.port, debug=args.debug)
    else:
        # Default behavior or CLI help
        parser.print_help()
        logging.info("\n[!] Use --web to launch the professional dashboard.")

if __name__ == "__main__":
    main()
