#!/bin/bash
# DissectX Premium Deployment Script
# Usage: sudo ./deploy.sh [domain]

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}[*] DissectX Deployment Initiated...${NC}"

# 1. Check Root
if [ "$EUID" -ne 0 ]; then 
  echo -e "${RED}[!] Please run as root (sudo ./deploy.sh)${NC}"
  exit 1
fi

# 2. System Dependencies
echo -e "${BLUE}[*] Installing System Dependencies...${NC}"
apt-get update
# Install Node.js 18.x or 20.x if not present (simplified for standard Ubuntu/Debian)
if ! command -v node &> /dev/null; then
    echo -e "${BLUE}[*] Installing Node.js...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi
apt-get install -y python3-pip python3-venv nginx certbot python3-certbot-nginx tmux

# 3. Frontend Build
echo -e "${BLUE}[*] Building React Frontend...${NC}"
cd src/web/client
npm install
npm run build
cd ../../..

# 4. Backend Dependencies
echo -e "${BLUE}[*] Installing Python Dependencies...${NC}"
# Create Virtual Env if not exists
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
# Ensure pm2 is installed for process management
if ! command -v pm2 &> /dev/null; then
    echo -e "${BLUE}[*] Installing PM2...${NC}"
    npm install -g pm2
fi

# 5. Configuration
echo -e "${GREEN}[+] Build Complete.${NC}"
echo -e "${BLUE}[*] To start the dashboard, use:${NC}"
echo -e "    pm2 start \"./venv/bin/python3 main.py --web --port 5000\" --name dissectx-dashboard"
echo -e "${BLUE}[*] To deploy Phishing Infrastructure:${NC}"
echo -e "    The dashboard will handle Nginx/Certbot orchestration dynamically."

# 6. PM2 Startup
read -p "Do you want to start the dashboard now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    pm2 delete dissectx-dashboard 2>/dev/null || true
    pm2 start main.py --interpreter ./venv/bin/python3 --name dissectx-dashboard -- --web --port 5000
    pm2 save
    pm2 startup
    echo -e "${GREEN}[+] Dashboard Online at http://YOUR_VPS_IP:5000${NC}"
fi
