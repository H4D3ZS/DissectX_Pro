#!/bin/bash
# DissectX DNS Helper
# Usage: ./add_host.sh <domain>

DOMAIN=$1
IP="127.0.0.1"

if [ -z "$DOMAIN" ]; then
    echo "Usage: ./add_host.sh <domain>"
    exit 1
fi

if grep -q "$DOMAIN" /etc/hosts; then
    exit 0
fi

echo "[*] Requesting permission to add $DOMAIN to /etc/hosts..."

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS: Use osascript for GUI prompt
    CMD="echo '$IP $DOMAIN' >> /etc/hosts"
    osascript -e "do shell script \"$CMD\" with administrator privileges"
else
    # Linux/Other: Try sudo (might fail if background)
    if [ "$EUID" -ne 0 ]; then
        echo "$IP $DOMAIN" | sudo tee -a /etc/hosts > /dev/null
    else
        echo "$IP $DOMAIN" >> /etc/hosts
    fi
fi
