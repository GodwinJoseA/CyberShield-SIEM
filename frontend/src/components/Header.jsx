import { useNavigate } from "react-router-dom";
import { logout } from "../services/authService";

export default function Header() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 30px",
        background: "#0f172a",
        borderBottom: "1px solid #1e293b",
      }}
    >
      <h2>CyberShield SIEM</h2>

      <button
        onClick={handleLogout}
        style={{
          background: "#ef4444",
          color: "#fff",
          padding: "10px 18px",
          borderRadius: "8px",
          cursor: "pointer",
          border: "none",
          fontWeight: "bold",
        }}
      >
        Logout
      </button>
    </header>
  );
}