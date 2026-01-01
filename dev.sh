#!/bin/bash
set -e

# Cleanup on exit
trap 'kill 0' SIGINT

echo "[*] DissectPhisher Dev Environment"
echo "[*] Starting Backend (Rust)..."

# Ensure directories exist
mkdir -p phishlets
mkdir -p admin_panel
mkdir -p evilginx_db

# Start Backend in background
export ADMIN_TOKEN="secret"
cargo run &
BACKEND_PID=$!

echo "[*] Waiting for Backend (Port 1337)..."
while ! nc -z localhost 1337; do   
  sleep 1
done
echo "[+] Backend Online!"
echo ""
echo "=================================================="
echo "   DissectPhisher Access Credentials"
echo "=================================================="
echo "   Token:    secret"
echo "   API URL:  http://localhost:1337"
echo "=================================================="
echo ""

echo "[*] Starting Frontend (Web Mode)..."
echo "[*] Opening http://localhost:1420"
open http://localhost:1420 2>/dev/null || xdg-open http://localhost:1420 2>/dev/null || echo "Please open http://localhost:1420"

cd gui
npm run dev

# Wait for backend to finish
wait $BACKEND_PID
