#!/bin/bash
# DissectX / Evilginx-Rust Deployment Script
# Usage: sudo ./deploy.sh [domain]

set -e

if [ "$EUID" -ne 0 ]; then 
  echo "Please run as root (sudo)"
  exit 1
fi

DOMAIN=$1

echo "[*] DissectX Deployment Initiated..."

# 1. Stop conflicting services
echo "[*] Stopping Nginx/Apache to free ports 80/443..."
systemctl stop nginx || true
systemctl stop apache2 || true

# 2. Build Release (if local)
if [ -f "Cargo.toml" ]; then
    echo "[*] Installing Build Dependencies..."
    apt update && apt install -y pkg-config libssl-dev build-essential
    
    # Check for GUI Build
    if [ -d "gui" ]; then
        echo "[*] Frontend (React/Tauri) detected in 'gui/'..."
        if ! command -v npm &> /dev/null; then
             echo "[-] npm not found. Installing Node.js..."
             curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
             apt-get install -y nodejs
        fi
        
        echo "[*] Building Frontend..."
        cd gui
        npm install
        npm run build || { echo "Frontend build failed"; exit 1; }
        cd ..
    fi

    echo "[*] Building Release Binary..."
    # Ensure build tools
    if ! command -v cargo &> /dev/null; then
        echo "[-] Cargo not found. Installing Rust..."
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
        source $HOME/.cargo/env
    fi
    cargo build --release
    BINARY="./target/release/evilginx-rust"
else
    # Assume binary provided or pre-built
    BINARY="./evilginx-rust"
fi

if [ ! -f "$BINARY" ]; then
    echo "[-] Binary not found at $BINARY. Build failed?"
    exit 1
fi

# 3. Install to /opt/dissectx
INSTALL_DIR="/opt/dissectx"
mkdir -p "$INSTALL_DIR/phishlets"
mkdir -p "$INSTALL_DIR/templates"
mkdir -p "$INSTALL_DIR/admin_panel"
mkdir -p "$INSTALL_DIR/.ssl_cache"

echo "[*] Installing to $INSTALL_DIR..."
cp "$BINARY" "$INSTALL_DIR/evilginx-rust"
chmod +x "$INSTALL_DIR/evilginx-rust"

# Copy Assets if available
if [ -d "phishlets" ]; then cp -r phishlets/* "$INSTALL_DIR/phishlets/"; fi
if [ -d "templates" ]; then cp -r templates/* "$INSTALL_DIR/templates/"; fi
if [ -d "gui/dist" ]; then 
    echo "[*] Deploying Frontend Assets..."
    rm -rf "$INSTALL_DIR/admin_panel/*"
    cp -r gui/dist/* "$INSTALL_DIR/admin_panel/"
elif [ -d "admin_panel" ]; then 
    cp -r admin_panel/* "$INSTALL_DIR/admin_panel/"
fi

# 4. Create Systemd Service
echo "[*] Creating Systemd Service..."
cat <<EOF > /etc/systemd/system/evilginx.service
[Unit]
Description=Evilginx-Rust Phishing Platform
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$INSTALL_DIR
ExecStart=$INSTALL_DIR/evilginx-rust -p $INSTALL_DIR/phishlets
Restart=always
RestartSec=5
# Environment Configuration
Environment=RUST_LOG=info
$(if [ ! -z "$DOMAIN" ]; then echo "Environment=EVILGINX_BASE_DOMAIN=$DOMAIN"; fi)
# Set your ACME Email here if needed
# Environment=EVILGINX_ACME_EMAIL=admin@$DOMAIN

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
echo "[+] Service created."

# 5. Enable & Start
# Ask user?
read -p "Start service now? [y/N] " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    systemctl enable evilginx
    systemctl start evilginx
    echo "[+] Service STARTED."
    echo "    Admin Panel: https://$DOMAIN:3000 (if active) or http://localhost:3000"
    echo "    Master Key:  $INSTALL_DIR/.master.key"
fi

echo "[*] Deployment Complete."
