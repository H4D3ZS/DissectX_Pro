# 🦅 DissectPhisher - Next-Gen Adversarial Simulation Platform

> **⚠️ LEGAL DISCLAIMER & SAFETY WARNING ⚠️**
>
> **DissectPhisher is a professional security assessment framework designed SOLELY for authorized educational and defensive research purposes.**
>
> 1.  **Authorization Required**: You must have explicit, written consent from the owner of any system, network, or application you target.
> 2.  **No Malicious Use**: Usage of this tool for attacking targets without prior mutual consent is **illegal**.
> 3.  **Liability**: The developers assume **no liability** for misuse. This is a "White Hat" tool intended to help organizations identify and fix vulnerabilities.
>
> **By using this software, you agree to these terms.**

---

![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Rust](https://img.shields.io/badge/Rust-Blazingly_Fast-orange.svg?logo=rust)
![Tauri](https://img.shields.io/badge/Tauri-Desktop-blue.svg?logo=tauri)
![React](https://img.shields.io/badge/React-Admin-cyan.svg?logo=react)

## 🎯 Overview

**DissectPhisher** (formerly DissectX) is a high-performance, Rust-based **Advanced Phishing & Red Teaming Framework**. It represents a significant evolution in adversarial simulation, moving away from legacy Python wrappers to a native, highly concurrent **Rust Core** paired with a modern **React/Tauri** dashboard.

It is designed to simulate sophisticated threat actors (APTs) to test an organization's resilience against:
*   **AiTM (Adversary-in-the-Middle) Attacks**: Bypassing MFA using real-time proxying.
*   **BitB (Browser-in-the-Browser)**: Simulating native popup windows.
*   **Automated Evasion**: Bypassing security scanners and bot detection.

---

## 🚀 Key Capabilities

### 1. ⚡ Iron Maiden Core (Rust)
The engine has been rewritten from scratch in Rust for maximum performance and stability.
*   **Zero-Touch SSL**: Automatic Let's Encrypt certificates via `rustls-acme`.
*   **High Concurrency**: Powered by `tokio` and `hyper` to handle thousands of victims.
*   **Memory Safety**: Crash-resistant architecture suitable for long-term operations.

### 2. 🛡️ Aegis Defense System
Advanced cloaking to protect the infrastructure from discovery.
*   **ASN Blocking**: Automatically drops connections from security vendors and datacenters.
*   **Turnstile Integration**: Validates human presence before serving any content.
*   **Phantom DOM**: JIT-compiled obfuscation to evade brand scanners.

### 3. 🦅 Mission Control (Dashboard)
A unified command center for Red Teaams.
*   **Live Feed**: Real-time view of victim sessions and captured credentials.
*   **Phishlet Studio**: Manage and deploy attack templates (YAML) instantly.
*   **Tauri Desktop App**: Complete management via a native desktop client.

---

## 📦 Deployment

### Production (VPS)
We provide a unified deployment script that builds both the Rust Core and the React Dashboard.

```bash
# 1. Clone & Enter
git clone https://github.com/your-repo/dissectphisher.git
cd dissectphisher

# 2. Deploy (Auto-Builds Everything)
sudo ./deploy_rust.sh phishing.yourdomain.com
```

### Local Development
1.  **Backend**: `cargo run --release`
2.  **Frontend**: `cd gui && npm run tauri dev`

---

## 🛠️ Architecture

*   **Core**: Rust (`/src`)
*   **Frontend**: React + TypeScript + Tailwind (`/gui`)
*   **Reverse Proxy**: Hyper/Axum (Built-in)
*   **Database**: Sled (Embedded Key-Value Store)

---

## 🤝 Contributing

Contributions are welcome! Please ensure any Pull Requests related to offensive capabilities include appropriate guardrails and safety checks.

---

##  Acknowledgments

*   **Evilginx2** by Kuba Gretzky (@kgretzky) for the original concept.
*   **DissectPhisher** extends the concept with comprehensive API automation, GUI management, and new evasion techniques.

---

**Technological superiority is the best defense.**
