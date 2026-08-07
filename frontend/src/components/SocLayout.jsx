import { NavLink, useNavigate } from "react-router-dom";
import { FiActivity, FiAlertTriangle, FiChevronRight, FiFileText, FiGrid, FiList, FiLogOut, FiMonitor, FiSearch, FiShield, FiTarget, FiUsers } from "react-icons/fi";
import { logout } from "../services/authService";

const items = [["Overview", "/", FiGrid], ["Incidents", "/alerts", FiAlertTriangle], ["Log explorer", "/logs", FiList], ["Investigation", "/investigations", FiSearch], ["MITRE ATT&CK", "/mitre", FiTarget], ["Threat intelligence", "/intelligence", FiShield], ["Attack timeline", "/timeline", FiActivity], ["Agent health", "/agents", FiMonitor], ["Reports", "/reports", FiFileText], ["Access control", "/settings", FiUsers]];

export default function SocLayout({ children }) {
  const navigate = useNavigate();
  return <div className="soc-shell"><aside className="soc-sidebar"><div className="brand"><span className="brand-mark"><FiShield /></span><span><b>CyberShield</b><small>SOC COMMAND</small></span></div><div className="nav-label">OPERATIONS</div><nav>{items.map(([label, to, Icon]) => <NavLink key={to} to={to} end={to === "/"} className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}><Icon /><span>{label}</span><FiChevronRight /></NavLink>)}</nav><div className="sidebar-footer"><span className="live-dot" /> All systems monitored<br/><small>RBAC-ready · v2.0</small></div></aside><main className="soc-main"><header className="topbar"><div className="global-search"><FiSearch /><input placeholder="Search alerts, IPs, hosts, techniques…" /></div><div className="top-status"><span className="live-dot" /> Live telemetry <button aria-label="Sign out" onClick={() => { logout(); navigate("/login"); }}><FiLogOut /></button></div></header>{children}</main></div>;
}
