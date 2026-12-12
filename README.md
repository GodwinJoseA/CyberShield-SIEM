# 🛡️ CyberShield SIEM

**A custom SOC dashboard built on top of Wazuh and OpenSearch.** It's for monitoring alerts, investigating incidents, mapping attacks to MITRE ATT&CK and checking threat intelligence, all from one web interface.

> Built as a home-lab project to learn how a Security Operations Center (SOC) detects, triages and investigates attacks.

![Dashboard](screenshots/dashboard.png)

---

## 📌 Table of Contents
- [About the Project](#-about-the-project)
- [Lab Architecture](#-lab-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Attack Simulations & Detections](#-attack-simulations--detections)
- [Screenshots](#-screenshots)
- [Installation](#-installation)
- [What I Learned](#-what-i-learned)
- [Future Improvements](#-future-improvements)
- [Disclaimer](#-disclaimer)

---

## 📖 About the Project

Wazuh is a free, open-source SIEM/XDR platform. CyberShield is a custom web dashboard that connects to the **Wazuh Manager API** and the **Wazuh Indexer (OpenSearch)** to give a SOC analyst a simpler workflow:

1. **See** alerts and raw logs from all monitored machines
2. **Triage** alerts by severity and MITRE ATT&CK technique
3. **Investigate** an alert by checking IPs and file hashes on VirusTotal
4. **Track** each incident as a case (status, owner, priority, notes)
5. **Report** with an exportable PDF summary

---

## 🏗️ Lab Architecture

![Architecture](architecture/lab-diagram.png)

| Machine | OS | Role | IP |
|---|---|---|---|
| Wazuh Server | Ubuntu Server 24.04 | Wazuh Manager + Indexer (OpenSearch) | 192.168.1.38 |
| Victim | Windows 11 | Monitored endpoint (Wazuh agent `Godwin`) | 192.168.1.37 |
| Attacker | Kali Linux | Attack simulation | 192.168.1.41 |
| Analyst | Windows host | Runs CyberShield (backend + dashboard) | 127.0.0.1:8000 |

**Data flow:**
```
Windows / Linux agents ──► Wazuh Manager ──► Wazuh Indexer (OpenSearch)
                                                    │
                                    CyberShield backend (FastAPI)
                                                    │
                                    CyberShield dashboard (React)  ──► VirusTotal API
```

---

## ✨ Features

| Page | What it does |
|---|---|
| 🔐 **Login** | JWT-based authentication with protected routes |
| 📊 **Dashboard / Overview** | Alert counts, severity breakdown and charts |
| 🚨 **Alerts** | Live list of Wazuh alerts with a detail view for each |
| 🔎 **Log Explorer** | Search **all** agent events (`wazuh-archives-*`), not only alerts |
| 🧭 **MITRE ATT&CK** | Alerts mapped to MITRE tactics and techniques |
| 🕵️ **Investigations** | Case management: status, owner, priority, analyst notes (SQLite) |
| 🌐 **Threat Intelligence** | IP / hash / domain reputation lookup with the VirusTotal API |
| ⏱️ **Timeline** | Chronological view of events for an investigation |
| 💻 **Agents** | Health and status of all Wazuh agents |
| 📄 **Reports** | Executive summary report exported as PDF |
| ⚙️ **Settings / Access Control** | Configuration and user access |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| SIEM | Wazuh 4.14 (Manager, Indexer, Agents) |
| Backend | Python, FastAPI, Uvicorn, JWT (python-jose), WebSockets |
| Frontend | React 19, Vite, React Router, Recharts, jsPDF |
| Database | SQLite (investigation cases) |
| Threat Intel | VirusTotal API |
| Automation | PowerShell scripts (start / stop / status / auto-start) |

---

## ⚔️ Attack Simulations & Detections

I ran four attacks against the Windows 11 endpoint (agent `Godwin`) and detected each one in CyberShield. Full write-ups are in [docs/incident-reports.md](docs/incident-reports.md).

| # | Attack | Event ID | MITRE ATT&CK | Tactic | Result |
|---|---|---|---|---|---|
| 1 | Admin group changed | 4732 | T1484 – Domain Policy Modification | Privilege Escalation | ✅ Detected (Critical) |
| 2 | Brute-force login | 4625 | T1110 – Brute Force | Credential Access | ✅ Detected (Critical) |
| 3 | New service created | 7045 | T1543.003 – Create System Service | Persistence | ✅ Detected |
| 4 | Audit log cleared | 1102 | T1070 – Indicator Removal | Defense Evasion | ✅ Detected |

### Example Incident Report: Brute-Force Attack (INC-002)

| Field | Details |
|---|---|
| **Alert** | Multiple SMB authentication failures detected (active brute-force attack) |
| **Severity** | Critical (Level 12) |
| **Source IP** | 192.168.1.41 (Kali) |
| **Target** | Windows 11 endpoint `Godwin` — user `ggod7` |
| **Detected as** | Windows Event ID 4625 |
| **MITRE** | T1110 – Brute Force (Credential Access) |
| **Verdict** | True Positive |
| **Response** | Block the source IP, enable account lockout, enforce strong passwords / MFA |

![Brute force detection](screenshots/detection-bruteforce.png)

---

## 📸 Screenshots

### Security Overview
![Dashboard](screenshots/dashboard.png)

### Detections
| Admin group changed (4732) | Brute force (4625) |
|---|---|
| ![](screenshots/detection-4732.png) | ![](screenshots/detection-bruteforce.png) |

| New service (7045) | Audit log cleared (1102) |
|---|---|
| ![](screenshots/detection-service.png) | ![](screenshots/detection-logcleared.png) |

### MITRE ATT&CK coverage
![MITRE ATT&CK](screenshots/mitre.png)

---

## ⚙️ Installation

### Prerequisites
- A running **Wazuh 4.x** server (Manager + Indexer) with at least one agent
- Python 3.10+
- Node.js 18+
- (Optional) A free VirusTotal API key

### 1. Clone the repository
```bash
git clone https://github.com/GodwinJoseA/CyberShield-SIEM.git
cd CyberShield-SIEM
```

### 2. Configure the backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env       # then edit .env with your Wazuh IP and passwords
```

### 3. Build the frontend
```bash
cd ../frontend
npm install
npm run build
```

### 4. Start CyberShield (Windows)
```powershell
.\start-cybershield.ps1
```
Then open **http://127.0.0.1:8000** in your browser.

> To collect **all** agent logs (not just alerts), see [docs/ALL_LOG_COLLECTION.md](docs/ALL_LOG_COLLECTION.md).

---

## 🎓 What I Learned
- How a SIEM collects, stores and correlates logs (Wazuh Manager → Indexer)
- Important Windows Event IDs for SOC work (4624, 4625, 4688, 4720)
- Mapping real attacks to the **MITRE ATT&CK** framework
- The SOC alert workflow: detect → triage → investigate → document → respond
- Using threat intelligence (VirusTotal) to enrich alerts
- Working with REST APIs, OpenSearch queries and JWT authentication

---

## 🚀 Future Improvements
- [ ] Custom Wazuh detection rules for more attack types
- [ ] Email / Telegram notifications for critical alerts
- [ ] AbuseIPDB integration
- [ ] Automated response (block IP with Wazuh Active Response)
- [ ] Docker setup for easy installation

---

## 🤖 Development Note
I designed the lab, the SIEM setup, the attack simulations and the investigations myself. I wrote the application code with help from AI tools (ChatGPT), then tested and debugged it in my own lab.

---

## ⚠️ Disclaimer
This project is for **educational purposes only**. All attacks were run in my own isolated lab environment. Do not use these techniques on systems you don't own or have permission to test.

---

## 👤 Author
**Godwin Jose**: BCA student | Aspiring SOC Analyst
🔗 [GitHub](https://github.com/GodwinJoseA) · [LinkedIn](https://www.linkedin.com/in/YOUR-LINKEDIN)
