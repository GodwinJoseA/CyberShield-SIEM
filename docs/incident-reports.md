# 🚨 Incident Reports

Investigations performed in the CyberShield SIEM home lab. Each attack was run in an isolated VirtualBox environment that I control, detected in Wazuh, and triaged through the CyberShield dashboard.

**Lab setup**

| Role | Machine | IP |
|---|---|---|
| SIEM server | Ubuntu Server 24.04 (Wazuh Manager + Indexer) | 192.168.1.38 |
| Victim endpoint | Windows 11 (Wazuh agent `Godwin`) | 192.168.1.37 |
| Analyst console | CyberShield dashboard | 127.0.0.1:8000 |

---

## INC-001 — Privilege Escalation via Local Admin Group Change

| Field | Details |
|---|---|
| **Date** | 2026-12-12 |
| **Severity** | High |
| **Status** | Closed — True Positive |
| **Analyst** | Godwin Jose |
| **Affected host** | Windows 11 endpoint (agent `Godwin`, 192.168.1.37) |
| **MITRE ATT&CK** | T1136.001 – Create Account: Local Account / T1098 – Account Manipulation |

### Summary
A new local user was created on the Windows 11 endpoint and added to the **Administrators** group. On a production host this is a classic persistence and privilege-escalation technique: an attacker plants a backdoor admin account to regain access later.

### Detection
Wazuh raised an alert from the Windows Security channel, surfaced in CyberShield under **Incidents**:

- **Windows Event ID 4732** — "A member was added to a security-enabled local group" (the Administrators group)
- Supporting event **4720** — "A user account was created"

### Evidence
Commands executed on the victim to simulate the attack:

```powershell
net user hacker **** /add
net localgroup administrators hacker /add
```

The 4732 event recorded the `hacker` account being added to the local Administrators group, with the source account and timestamp.

### Triage
- The account `hacker` was not part of any approved change or ticket.
- It was granted administrative rights immediately after creation — a strong indicator of malicious intent.
- **Verdict: True Positive** (attack simulated by the analyst for testing).

### Response
1. Removed the rogue account:
   ```powershell
   net user hacker /delete
   ```
   (Deletion raises Event **4726**, also visible in CyberShield.)
2. Recommended controls for a real environment:
   - Alert on every Administrators-group change (Event 4732) as high priority.
   - Require admin-group changes to map to an approved change ticket.
   - Review who holds local admin rights on endpoints regularly.

---

## INC-002 — _(next attack: to be added)_

Planned simulations to extend this report:
- Network service discovery (Nmap port scan) → T1046
- Brute-force authentication → T1110
- Suspicious PowerShell execution → T1059.001

Each will follow the same format: summary, detection (Event ID + MITRE), evidence, triage, response.
