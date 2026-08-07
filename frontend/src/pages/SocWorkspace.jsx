import { useLocation } from "react-router-dom";
import SocLayout from "../components/SocLayout";

import OverviewPage from "./OverviewPage";
import IncidentsPage from "./IncidentsPage";
import LogExplorerPage from "./LogExplorerPage";
import InvestigationsPage from "./InvestigationsPage";
import MitrePage from "./MitrePage";
import ThreatIntelligencePage from "./ThreatIntelligencePage";
import TimelinePage from "./TimelinePage";
import AgentsPage from "./AgentsPage";
import ReportsPage from "./ReportsPage";
import AccessControlPage from "./AccessControlPage";

const pageTitles = {
  "/": "Security Overview",
  "/alerts": "Incident Queue",
  "/logs": "Log Explorer",
  "/investigations": "Investigation Cases",
  "/mitre": "MITRE ATT&CK Coverage",
  "/intelligence": "Threat Intelligence",
  "/timeline": "Attack Timeline",
  "/agents": "Endpoint Health",
  "/reports": "Executive Reports",
  "/settings": "Access Control",
};

export default function SocWorkspace() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || pageTitles["/"];

  let content;
  if (pathname === "/logs") content = <LogExplorerPage />;
  else if (pathname === "/mitre") content = <MitrePage />;
  else if (pathname === "/intelligence") content = <ThreatIntelligencePage />;
  else if (pathname === "/timeline") content = <TimelinePage />;
  else if (pathname === "/agents") content = <AgentsPage />;
  else if (pathname === "/reports") content = <ReportsPage />;
  else if (pathname === "/settings") content = <AccessControlPage />;
  else if (pathname === "/alerts") content = <IncidentsPage />;
  else if (pathname === "/investigations") content = <InvestigationsPage />;
  else content = <OverviewPage />;

  return (
    <SocLayout>
      <div className="workspace">{content}</div>
    </SocLayout>
  );
}
