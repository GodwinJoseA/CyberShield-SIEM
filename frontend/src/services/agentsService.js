const API_BASE = "http://127.0.0.1:8000";

export async function getAgents() {
  try {
    const response = await fetch(`${API_BASE}/agents`);

    if (!response.ok) {
      throw new Error("Unable to fetch agents");
    }

    const data = await response.json();

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data.agents)) {
      return data.agents;
    }

    return [];
  } catch (error) {
    console.error("Agents Service Error:", error);

    return [
      {
        id: 1,
        name: "Windows-11",
        os: "Windows 11 Pro",
        ip: "192.168.1.10",
        version: "4.12.0",
        status: "Active",
      },
      {
        id: 2,
        name: "Ubuntu-Server",
        os: "Ubuntu Server 24.04",
        ip: "192.168.1.20",
        version: "4.12.0",
        status: "Active",
      },
      {
        id: 3,
        name: "Kali-Linux",
        os: "Kali Linux",
        ip: "192.168.1.30",
        version: "4.12.0",
        status: "Disconnected",
      },
      {
        id: 4,
        name: "Windows-Server",
        os: "Windows Server 2022",
        ip: "192.168.1.40",
        version: "4.12.0",
        status: "Active",
      },
    ];
  }
}