# CyberShield SIEM

An enterprise-style Security Operations Center (SOC) dashboard built by **Godwin Jose A**. CyberShield SIEM connects a React interface and FastAPI services to Wazuh data so analysts can monitor endpoints, review alerts, explore logs, investigate incidents, and track security activity from one workspace.

> Portfolio project for demonstrating practical SOC monitoring, SIEM integration, API development, and security operations workflows.

## Key capabilities

- SOC overview with security metrics and visual summaries
- Wazuh agent health and endpoint inventory
- Alert triage and detailed alert views
- Incident and investigation workspaces
- Log Explorer for security-event analysis
- MITRE ATT&CK-oriented visibility
- Threat-intelligence and timeline views
- Role and access-control interface
- PDF report export
- Windows scripts for starting, stopping, restarting, and checking the application
- Environment-based secret management with safe example configuration

## Architecture

```text
Windows / Linux endpoints
          |
          v
     Wazuh Manager
          |
     Wazuh API + Indexer
          |
          v
  FastAPI backend services
          |
          v
   React + Vite SOC dashboard
```

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios, Recharts |
| Backend | Python, FastAPI, Uvicorn |
| Security platform | Wazuh Manager, Wazuh API, Wazuh Indexer |
| Endpoint telemetry | Wazuh Agent, Windows Event Logs, Sysmon |
| Authentication | JWT-based application authentication |
| Reporting | jsPDF and AutoTable |
| Automation | PowerShell |

## Repository structure

```text
CyberShield-SIEM/
├── backend/                 # FastAPI API, integrations, routes, services, and database
├── frontend/                # React SOC dashboard
├── docs/                    # Technical documentation
├── scripts/                 # Runtime helper scripts
├── start-cybershield.ps1
├── stop-cybershield.ps1
├── restart-cybershield.ps1
└── status-cybershield.ps1
```

## Prerequisites

- Python 3.10 or newer
- Node.js and npm
- A reachable Wazuh Manager/API
- Wazuh Indexer access for log queries
- Windows PowerShell for the supplied startup scripts

## Configuration

1. Copy the example environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

2. Open `backend\.env` and enter your local Wazuh and application settings.

Never commit `.env`, credentials, API keys, or authentication tokens. Local environment files are excluded by `.gitignore`.

## Run locally

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

Open a second PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```

Alternatively, use the included PowerShell launcher from the repository root:

```powershell
.\start-cybershield.ps1
```

## Validation

For the frontend:

```powershell
cd frontend
npm run lint
npm run build
```

For the backend:

```powershell
cd backend
python -m compileall app
```

Full functionality requires valid local Wazuh services and credentials. The repository deliberately contains no production credentials or private environment files.

## Security notes

- TLS verification should remain enabled outside isolated lab environments.
- Replace all example secrets before running the application.
- Use least-privilege Wazuh accounts.
- Do not expose the backend, Wazuh API, or Indexer directly to the public internet.
- This is a portfolio/lab implementation, not a production-certified security product.

## Project highlights

This project demonstrates:

- SIEM and endpoint-monitoring integration
- REST API design with FastAPI
- React dashboard development
- SOC alert and investigation workflows
- Windows and Linux security telemetry
- Secure configuration and repository hygiene

## Author

**Godwin Jose A**  
Aspiring SOC Analyst and Cybersecurity Professional

---

If this project is useful, consider starring the repository.
