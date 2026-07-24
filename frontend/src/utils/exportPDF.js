import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportAlertPDF(alert, notes, status) {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(0, 102, 204);
  doc.text("CyberShield SIEM", 14, 20);

  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text("Security Investigation Report", 14, 30);

  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);

  autoTable(doc, {
    startY: 48,
    head: [["Field", "Value"]],
    body: [
      ["Alert ID", alert.id],
      ["Agent", alert.agent],
      ["Severity", alert.severity],
      ["Rule", alert.description || alert.rule],
      ["Rule ID", alert.rule_id || "-"],
      ["Timestamp", alert.timestamp],
      ["Source IP", alert.source_ip || "-"],
      ["Destination IP", alert.destination_ip || "-"],
      ["User", alert.username || "-"],
      ["Status", status],
    ],
  });

  let y = doc.lastAutoTable.finalY + 10;

  doc.setFontSize(14);
  doc.text("MITRE ATT&CK", 14, y);

  y += 8;

  doc.setFontSize(11);

  doc.text(
    `Technique: ${
      alert.mitre?.technique?.join(", ") || "-"
    }`,
    14,
    y
  );

  y += 7;

  doc.text(
    `Technique ID: ${
      alert.mitre?.id?.join(", ") || "-"
    }`,
    14,
    y
  );

  y += 7;

  doc.text(
    `Tactic: ${
      alert.mitre?.tactic?.join(", ") || "-"
    }`,
    14,
    y
  );

  y += 15;

  doc.setFontSize(14);
  doc.text("Analyst Notes", 14, y);

  y += 8;

  doc.setFontSize(11);

  const wrappedNotes = doc.splitTextToSize(
    notes || "No notes added.",
    180
  );

  doc.text(wrappedNotes, 14, y);

  y += wrappedNotes.length * 7 + 10;

  doc.setFontSize(14);
  doc.text("Raw Log", 14, y);

  y += 8;

  doc.setFontSize(9);

  const rawLog = JSON.stringify(alert, null, 2);

  const wrappedLog = doc.splitTextToSize(rawLog, 180);

  doc.text(wrappedLog, 14, y);

  doc.save(`CyberShield_Investigation_${alert.id}.pdf`);
}