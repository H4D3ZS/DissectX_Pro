# 🔍 DissectX - Advanced Security Operations Framework

> **⚠️ LEGAL DISCLAIMER & SAFETY WARNING ⚠️**
>
> **DissectX is a professional security assessment framework designed SOLELY for authorized educational and defensive research purposes.**
>
> 1.  **Authorization Required**: You must have explicit, written consent from the owner of any system, network, or application you target with this software.
> 2.  **No Malicious Use**: Usage of this tool for attacking targets without prior mutual consent is **illegal**. It is the end user's responsibility to obey all applicable local, state, and federal laws.
> 3.  **Liability**: The developers of DissectX assume **no liability** and are not responsible for any misuse or damage caused by this program. This is a "White Hat" tool intended to help organizations identify and fix vulnerabilities before malicious actors exploit them.
>
> **By downloading, installing, or using this software, you agree to use it responsibly and lawfully.**

---

![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Python](https://img.shields.io/badge/python-3.8+-blue.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

## 🎯 Overview

**DissectX** has evolved from a pure binary analysis tool into a comprehensive **Red Teaming & Security Operations Framework**. It unifies advanced Reverse Engineering capabilities with modern Social Engineering simulations, providing a "Single Pane of Glass" for security researchers and penetration testers.

Whether you are dissecting malware, analyzing unknown binaries, or simulating complex phishing campaigns to test organizational resilience, DissectX provides the professional tooling required.

---

## 🚀 Key Modules & Capabilities

### 1. 🕷️ Project Phisher (Social Engineering)
Automated orchestration of high-fidelity phishing simulations to test human detection capabilities.
*   **Evilginx Integration**: Seamlessly deploying "Phishlets" for session token auditing (MFA bypass verification).
*   **Ghost Rider**: Automated screenshot capture of compromised sessions for rapid impact demonstration.
*   **Medusa Lure Engine**: Smart redirection and cloaking to simulate sophisticated threat actor infrastructure.
*   **Valkyrie Voice**: Text-to-Speech synthesis for simulating Vishing (Voice Phishing) scenarios.

### 2. 🔍 Project Cortex (Binary Analysis)
The core reverse engineering engine, comparable to industry standards.
*   **Multi-Arch Support**: x86/x64, ARM/ARM64, MIPS.
*   **Dynamic Emulation**: Powered by Unicorn Engine for safe, sandboxed code execution.
*   **Auto-Deobfuscation**: Detects and unpacks common malware packing techniques.
*   **ROP Gadget Finding**: Automated discovery of Return-Oriented Programming chains for exploit development research.

### 3. 🛡️ Infrastructure Automation
*   **VPS Orchestrator**: "One-click" deployment of secure C2 infrastructure using Nginx and Certbot.
*   **Mission Control**: Real-time websocket-based dashboard for monitoring all active operations.
*   **Tunneling Support**: Built-in support for `tunnelto`, `ngrok`, and `pinggy` for local development.

---

## 📦 Deployment & Installation

### Option A: VPS Production Deployment (Recommended)
We provide an automated script for Ubuntu/Debian servers that installs Nginx, Node.js, Python, and configures the environment.

```bash
# From the root of the repository
sudo ./deploy.sh
```
*See `DEPLOYMENT_GUIDE.md` for detailed VPS instructions.*

### Option B: Local Development
1.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    cd src/web/client && npm install
    ```
2.  **Build Frontend**:
    ```bash
    npm run build
    ```
3.  **Run**:
    ```bash
    python main.py --web
    ```

---

## 🛠️ Usage Guide

### Starting the Web Interface
The professional dashboard is the primary interface for DissectX.
```bash
python main.py --web --port 5000
```
Access via browser at `http://localhost:5000` (or your VPS IP).

### Binary Analysis (CLI)
For quick analysis without the GUI:
```bash
# Analyze a binary
python main.py target_binary.exe --full

# Dynamic Emulation
python main.py malware_sample.bin --emulate
```

---

## 🤝 Contributing

Contributions are welcome! Please ensure any Pull Requests related to offensive capabilities include appropriate guardrails and safety checks.

1.  Fork the repository
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## � Acknowledgments & Credits

### Evilginx2
Special thanks to **Kuba Gretzky (@kgretzky)** for the original [**Evilginx2**](https://github.com/kgretzky/evilginx2) framework, which forms the core of our Phisher module.

**Our Modifications:**
1.  **Python Orchestrator**: We replaced the manual Go CLI with a Python-based wrapper (`EvilginxDriver`) that automates stdin/stdout interaction via a headless sub-process.
2.  **Dynamic Phishlets**: Instead of static YAML files, we implemented `PhishletGenerator` to auto-adjust configuration based on user input, ensuring compatibility with modern MFA flows.
3.  **Ghost Rider Integration**: We added a post-exploitation hook that triggers Puppeteer to screenshot the victim's session using the intercepted cookies, providing immediate visual confirmation of access.

---

## �📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Made for the Security Community.**
*Technological superiority is the best defense.*
