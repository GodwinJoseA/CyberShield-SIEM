import { NavLink } from "react-router-dom";
import {
  FaShieldAlt,
  FaChartPie,
  FaBell,
  FaDesktop,
  FaCog,
  FaChevronRight,
  FaCircle,
} from "react-icons/fa";

function Sidebar() {
  const menu = [
    {
      name: "Dashboard",
      icon: <FaChartPie />,
      path: "/",
    },
    {
      name: "Agents",
      icon: <FaDesktop />,
      path: "/agents",
    },
    {
      name: "Alerts",
      icon: <FaBell />,
      path: "/alerts",
    },
    {
      name: "Settings",
      icon: <FaCog />,
      path: "/settings",
    },
  ];

  return (
    <aside
      style={{
        width: 270,
        minHeight: "100vh",
        background: "#0b1220",
        borderRight: "1px solid #1f2937",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          padding: "28px 24px",
          borderBottom: "1px solid #1f2937",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "linear-gradient(135deg,#2563eb,#06b6d4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 20px rgba(37,99,235,.35)",
            }}
          >
            <FaShieldAlt color="white" size={20} />
          </div>

          <div>
            <div
              style={{
                color: "#fff",
                fontWeight: 700,
                fontSize: 20,
              }}
            >
              CyberShield
            </div>

            <div
              style={{
                color: "#94a3b8",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              Enterprise SIEM
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "24px 16px 12px",
          color: "#64748b",
          fontSize: 11,
          letterSpacing: 1.2,
          fontWeight: 700,
        }}
      >
        SECURITY OPERATIONS
      </div>

      <div
        style={{
          padding: "0 14px",
        }}
      >
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              textDecoration: "none",
              color: isActive ? "#ffffff" : "#cbd5e1",
              background: isActive
                ? "linear-gradient(90deg,#2563eb,#1d4ed8)"
                : "transparent",
              padding: "15px 16px",
              borderRadius: 12,
              marginBottom: 8,
              border: isActive
                ? "1px solid #3b82f6"
                : "1px solid transparent",
              transition: "all .25s",
            })}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontWeight: 600,
              }}
            >
              <span style={{ fontSize: 17 }}>{item.icon}</span>
              {item.name}
            </div>

            <FaChevronRight size={11} />
          </NavLink>
        ))}
      </div>

      <div
        style={{
          marginTop: "auto",
          padding: 22,
          borderTop: "1px solid #1f2937",
        }}
      >
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#22c55e",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            <FaCircle size={8} />
            System Healthy
          </div>

          <div
            style={{
              marginTop: 12,
              color: "#94a3b8",
              fontSize: 12,
              lineHeight: 1.7,
            }}
          >
            Version
            <br />
            <span
              style={{
                color: "#ffffff",
                fontWeight: 600,
              }}
            >
              CyberShield SIEM v1.0
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;