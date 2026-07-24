import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const COLORS = ["#22c55e", "#facc15", "#f97316", "#ef4444"];

export default function DashboardCharts({ dashboard }) {
  if (!dashboard) return null;

  const timeline = dashboard.timeline || new Array(24).fill(0);

  const severityChart = dashboard.severity_chart || {
    Low: 0,
    Medium: 0,
    High: 0,
    Critical: 0,
  };

  const agentChart = dashboard.agent_chart || {};

  const timelineData = timeline.map((count, hour) => ({
    hour: `${hour}:00`,
    alerts: count,
  }));

  const severityData = [
    { name: "Low", value: severityChart.Low },
    { name: "Medium", value: severityChart.Medium },
    { name: "High", value: severityChart.High },
    { name: "Critical", value: severityChart.Critical },
  ];

  const agentData = Object.entries(agentChart).map(([name, alerts]) => ({
    name,
    alerts,
  }));

  return (
    <div className="charts-grid">
      <div className="chart-card">
        <h3>Attack Timeline</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="alerts"
              stroke="#00e5ff"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Alert Severity</h3>

        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={severityData} dataKey="value" outerRadius={100} label>
              {severityData.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Alerts by Agent</h3>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={agentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="alerts" fill="#00e5ff" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}