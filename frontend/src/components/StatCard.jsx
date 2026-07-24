import { FaArrowUp, FaArrowDown } from "react-icons/fa";

function StatCard({
  title,
  value,
  icon,
  color = "#3b82f6",
  change = "",
  trend = "up",
}) {
  return (
    <div
      style={{
        background: "#111827",
        border: "1px solid #1f2937",
        borderRadius: 18,
        padding: 22,
        transition: "all .25s ease",
        position: "relative",
        overflow: "hidden",
        minHeight: 165,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: color,
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <div
            style={{
              color: "#94a3b8",
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            {title}
          </div>

          <div
            style={{
              color: "#f8fafc",
              fontSize: 36,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            {value}
          </div>

          {change !== "" && (
            <div
              style={{
                marginTop: 16,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: 999,
                background:
                  trend === "up"
                    ? "rgba(34,197,94,.12)"
                    : "rgba(239,68,68,.12)",
                color: trend === "up" ? "#22c55e" : "#ef4444",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {trend === "up" ? (
                <FaArrowUp size={11} />
              ) : (
                <FaArrowDown size={11} />
              )}
              {change}
            </div>
          )}
        </div>

        <div
          style={{
            width: 62,
            height: 62,
            borderRadius: 16,
            background: `${color}20`,
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
          }}
        >
          {icon}
        </div>
      </div>

      <div
        style={{
          marginTop: 22,
          height: 8,
          borderRadius: 999,
          background: "#1e293b",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "78%",
            height: "100%",
            background: color,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
}

export default StatCard;