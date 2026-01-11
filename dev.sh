#!/bin/bash
set -e

# Cleanup on exit
trap 'kill 0' SIGINT

echo "[*] DissectPhisher Dev Environment"
echo "[*] Starting Backend (Rust)..."

# Kill existing processes on ports 1337 (API), 8080 (Proxy), 1420 (Vite), 1421 (HMR)
echo "[*] Cleaning up ports 1337, 8080, 1420, 1421..."
lsof -ti :1337,8080,1420,1421 | xargs kill -9 2>/dev/null || true
sleep 1

# Ensure directories exist
mkdir -p phishlets
mkdir -p admin_panel
mkdir -p evilginx_db

# Start Backend in background
export ADMIN_TOKEN="secret"
# Use a loop to keep it alive or just run it. For now, just run it and show output.
# If it crashes, we want to know.
RUST_LOG=info cargo run > backend.log 2>&1 &
BACKEND_PID=$!

echo "[*] Waiting for Backend (Port 1337)..."
# Wait up to 30 seconds
count=0
while ! nc -z localhost 1337; do   
  sleep 1
  count=$((count+1))
  if [ $count -ge 300 ]; then
      echo "[-] Backend failed to start. tail backend.log:"
      tail -n 20 backend.log
      exit 1
  fi
done
echo "[+] Backend Online!"
echo ""
echo "[*] Tailing backend logs..."
tail -f backend.log &
TAIL_PID=$!

echo "=================================================="
echo "   DissectPhisher Access Credentials"
echo "=================================================="
echo "   Token:    secret"
echo "   API URL:  http://localhost:1337"
echo "=================================================="
echo ""

echo "[*] Starting Frontend (Web Mode)..."
# echo "[*] Opening http://localhost:1420"
# open http://localhost:1420 2>/dev/null || xdg-open http://localhost:1420 2>/dev/null || echo "Please open http://localhost:1420"

cd gui
npm run dev

# Cleanup
kill $TAIL_PID
kill $BACKEND_PID
