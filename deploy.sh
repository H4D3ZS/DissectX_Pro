#!/bin/bash
# DissectX Pro - Multi-Distro Deployment Script
# Usage: sudo ./deploy.sh
# Supports: Ubuntu, Debian, Kali, Parrot OS

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}[*] DissectX Deployment Initiated...${NC}"

# 1. Check Root
if [ "$EUID" -ne 0 ]; then 
  echo -e "${RED}[!] Please run as root (sudo ./deploy.sh)${NC}"
  exit 1
fi

# 2. OS Detection & Info
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS_NAME=$NAME
    OS_VERSION=$VERSION_ID
    echo -e "${GREEN}[+] Detected OS: $OS_NAME $OS_VERSION${NC}"
else
    echo -e "${YELLOW}[!] OS detection failed. Assuming Debian-based system.${NC}"
fi

echo -e "${BLUE}[*] Kernel: $(uname -r)${NC}"

# 3. System Dependencies
echo -e "${BLUE}[*] Installing System Dependencies...${NC}"
export DEBIAN_FRONTEND=noninteractive

# Update package lists
apt-get update

# Base packages common to all supported distros
PACKAGES="python3-pip python3-venv nginx certbot python3-certbot-nginx redis-server tmux curl git build-essential libssl-dev libffi-dev"

# Install Node.js logic
if ! command -v node &> /dev/null; then
    echo -e "${BLUE}[*] Installing Node.js...${NC}"
    # Use NodeSource for consistent versioning across distros
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    PACKAGES="$PACKAGES nodejs"
else
    echo -e "${GREEN}[+] Node.js $(node -v) is already installed.${NC}"
fi

# Install Golang for Evilginx
if ! command -v go &> /dev/null; then
    echo -e "${BLUE}[*] Installing Golang (Required for Phishing Engine)...${NC}"
    PACKAGES="$PACKAGES golang-go"
fi

# Install all packages
apt-get install -y $PACKAGES

# 4. Build Phishing Engine (Evilginx)
# Ensure port 80/443 are free for the Phishing Engine / Certbot Standalone
echo -e "${YELLOW}[!] Stopping Nginx to free ports 80/443...${NC}"
systemctl stop nginx 2>/dev/null || true
systemctl disable nginx 2>/dev/null || true

echo -e "${BLUE}[*] Building Evilginx Phishing Core...${NC}"
if [ -d "evilginx2" ]; then
    cd evilginx2
    # Ensure Make is installed (build-essential covers it)
    make
    echo -e "${GREEN}[+] Evilginx binary compiled.${NC}"
    cd ..
else
    echo -e "${RED}[!] 'evilginx2' directory not found! Phishing module may fail.${NC}"
fi

# 5. Frontend Build
echo -e "${BLUE}[*] Building React Frontend...${NC}"
cd src/web/client
# Ensure clean install for frontend too
rm -rf node_modules package-lock.json
npm install
npm run build
cd ../../..

# 5. Backend Dependencies
echo -e "${BLUE}[*] Installing Python Backend...${NC}"

# Force Clean Virtual Environment (Fixes 'blinker', 'externally-managed', etc.)
if [ -d "venv" ]; then
    echo -e "${YELLOW}[*] Removing existing virtual environment for clean install...${NC}"
    rm -rf venv
fi

echo -e "${BLUE}[*] Creating new venv...${NC}"
python3 -m venv venv
source venv/bin/activate

echo -e "${BLUE}[*] Upgrading pip...${NC}"
./venv/bin/pip install --upgrade pip

echo -e "${BLUE}[*] Installing requirements (robust mode)...${NC}"
# Use --ignore-installed to handle potential system package conflicts safely within venv
./venv/bin/pip install -r requirements.txt --ignore-installed
# Force install PyJWT to prevent "ModuleNotFoundError: No module named 'jwt'" regression
echo -e "${BLUE}[*] Verifying PyJWT installation...${NC}"
./venv/bin/pip install "PyJWT>=2.8.0"
if ! ./venv/bin/python3 -c "import jwt; print('PyJWT verified!')" 2>/dev/null; then
    echo -e "${RED}[!] Critical Failure: PyJWT not found even after installation.${NC}"
    exit 1
fi

# Ensure pm2 is installed globally
if ! command -v pm2 &> /dev/null; then
    echo -e "${BLUE}[*] Installing PM2 Process Manager...${NC}"
    npm install -g pm2
fi

# 6. Final Configuration & Launch
echo -e "${GREEN}[+] Build & Install Complete.${NC}"
echo -e "${BLUE}[*] Dashboard Command:${NC}"
echo -e "    pm2 start main.py --interpreter ./venv/bin/python3 --name dissectx-dashboard -- --web --port 5000"

read -p "Do you want to start the dashboard now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    pm2 delete dissectx-dashboard 2>/dev/null || true
    # Use explicit interpreter path for reliability
    pm2 start main.py --interpreter ./venv/bin/python3 --name dissectx-dashboard --no-autorestart -- --web --port 5000
    pm2 save
    pm2 startup
    echo -e "${GREEN}[+] Dashboard Online at http://YOUR_VPS_IP:5000${NC}"
    echo -e "${YELLOW}[!] Logs: pm2 logs dissectx-dashboard${NC}"
fi
