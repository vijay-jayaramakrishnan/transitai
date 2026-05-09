import React, { useState } from "react";
import type { Incident } from "../types";
import { SeverityBadge } from "./SeverityBadge";

const categoryIcon: Record<string, string> = {
  Delay:    "🕐",
  Capacity: "👥",
  Safety:   "🚨",
  Fault:    "⚙️",
  General:  "📋",
};

interface Props {
  incident: Incident;
}

export const IncidentCard: React.FC<Props> = ({ incident }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: "14px 18px",
        marginBottom: 10,
        cursor: "pointer",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.15s",
      }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)")}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)")}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{categoryIcon[incident.category]}</span>
          <div>
            <strong style={{ fontSize: 14, color: "#111827" }}>{incident.location}</strong>
            <span style={{ color: "#6b7280", fontSize: 12, marginLeft: 8 }}>
              {incident.category}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <SeverityBadge severity={incident.severity} />
          <span style={{ fontSize: 11, color: "#9ca3af" }}>
            {new Date(incident.created_at).toLocaleTimeString()}
          </span>
          <span style={{ color: "#9ca3af", fontSize: 12 }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      <p style={{ margin: "8px 0 0", color: "#374151", fontSize: 13, lineHeight: 1.5 }}>
        {incident.issue}
      </p>

      {expanded && (
        <div style={{ marginTop: 12, borderTop: "1px solid #f3f4f6", paddingTop: 12 }}>
          <div
            style={{
              background: "#f0fdf4",
              borderRadius: 6,
              padding: "10px 14px",
              marginBottom: 10,
              borderLeft: "3px solid #16a34a",
            }}
          >
            <strong style={{ fontSize: 12, color: "#15803d", display: "block", marginBottom: 4 }}>
              Recommended Action
            </strong>
            <p style={{ margin: 0, fontSize: 13, color: "#166534", lineHeight: 1.5 }}>
              {incident.recommended_action}
            </p>
          </div>
          <p style={{ margin: "0 0 6px", fontSize: 12, color: "#6b7280", fontStyle: "italic" }}>
            {incident.reasoning}
          </p>
          <div style={{ display: "flex", gap: 16 }}>
            <span style={{ fontSize: 11, color: "#d1d5db" }}>Score: {incident.severity_score}/10</span>
            <span style={{ fontSize: 11, color: "#d1d5db" }}>Status: {incident.status}</span>
            <span style={{ fontSize: 11, color: "#d1d5db" }}>ID: {incident.id.slice(0, 8)}…</span>
          </div>
        </div>
      )}
    </div>
  );
};
