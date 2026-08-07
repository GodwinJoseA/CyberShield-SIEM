import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportAlertPDF(alert, notes, status) {
  if (!alert) return;

  const doc = new jsPDF();

  const agentName = typeof alert.agent === "object" ? (alert.agent.name || alert.agent.id || "Unknown") : (alert.agent || alert.agent_name || "Unknown");
  const agentIp = typeof alert.agent === "object" ? alert.agent.ip : (alert.agent_ip || "-");
  const ruleDesc = typeof alert.rule === "object" ? alert.rule.description : (alert.description || alert.rule || "-");
  const ruleId = typeof alert.rule === "object" ? alert.rule.id : (alert.rule_id || "-");

  // Title & Header
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // Dark slate
  doc.text("CyberShield SIEM", 14, 20);

  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235); // Primary blue
  doc.text("Security Investigation Report", 14, 28);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Report Generated: ${new Date().toLocaleString()}`, 14, 35);

  autoTable(doc, {
    startY: 42,
    head: [["Field", "Details"]],
    body: [
      ["Alert ID", String(alert.id || "-")],
      ["Agent Name", String(agentName)],
      ["Agent IP", String(agentIp)],
      ["Severity Level", `Level ${alert.severity || alert.rule_level || 0}`],
      ["Rule Description", String(ruleDesc)],
      ["Rule ID", String(ruleId)],
      ["Timestamp", String(alert.timestamp || "-")],
      ["Event ID", String(alert.event_id || "-")],
      ["Channel", String(alert.event_channel || "-")],
      ["Source IP", String(alert.source_ip || "-")],
      ["Destination IP", String(alert.destination_ip || "-")],
      ["User", String(alert.username || "-")],
      ["Case Status", String(status || "Open")],
    ],
    theme: "striped",
    headStyles: { fillColor: [15, 23, 42] },
  });

  let y = doc.lastAutoTable.finalY + 12;

  // MITRE Section
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("MITRE ATT&CK Framework Mapping", 14, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const tactics = Array.isArray(alert.mitre?.tactic) ? alert.mitre.tactic.join(", ") : (alert.mitre?.tactic || "-");
  const techNames = Array.isArray(alert.mitre?.technique) ? alert.mitre.technique.join(", ") : (alert.mitre?.technique || "-");
  const techIds = Array.isArray(alert.mitre?.id) ? alert.mitre.id.join(", ") : (alert.mitre?.id || "-");

  doc.text(`Tactics: ${tactics}`, 14, y);
  y += 6;
  doc.text(`Technique: ${techNames}`, 14, y);
  y += 6;
  doc.text(`Technique ID: ${techIds}`, 14, y);
  y += 12;

  // Analyst Notes
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("Analyst Investigation Notes", 14, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const wrappedNotes = doc.splitTextToSize(notes || "No notes recorded.", 180);
  doc.text(wrappedNotes, 14, y);

  y += wrappedNotes.length * 5 + 12;

  // Raw Event
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("Raw Event Payload", 14, y);
  y += 6;

  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  const rawText = JSON.stringify(alert.raw_event || alert.raw_log || alert, null, 2);
  const wrappedRaw = doc.splitTextToSize(rawText.slice(0, 3000), 180);
  doc.text(wrappedRaw, 14, y);

  doc.save(`CyberShield_Investigation_${alert.id}.pdf`);
}