import React, { useState } from "react";
import { submitReport } from "../services/api";
import type { Incident } from "../types";

interface Props {
  onSubmitted: (incident: Incident) => void;
}

const EXAMPLES = [
  "Route 42 bus broke down at Main St & 5th Ave. Engine failure. 80 passengers stranded, 25 min delay.",
  "Central Station platform 3 dangerously overcrowded — metro line suspended due to signal fault.",
  "Passenger reports smoke from carriage on Blue Line between Oak Park and Riverside. Evacuating now.",
];

export const ReportForm: React.FC<Props> = ({ onSubmitted }) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 10) return;
    setLoading(true);
    setError(null);
    try {
      const incident = await submitReport(text.trim());
      onSubmitted(incident);
      setText("");
    } catch (err: any) {
      setError(err.message || "Failed to process report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        border: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      }}
    >
      <h2 style={{ margin: "0 0 4px", fontSize: 17, color: "#111827" }}>
        🚨 Submit Incident Report
      </h2>
      <p style={{ margin: "0 0 16px", fontSize: 12, color: "#6b7280" }}>
        Describe in plain language — the AI agent does the rest.
      </p>

      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="e.g. Route 12 bus delayed 30 minutes at Union Square due to road accident..."
          rows={4}
          style={{
            width: "100%",
            padding: 12,
            border: "1px solid #d1d5db",
            borderRadius: 8,
            fontSize: 13,
            resize: "vertical",
            boxSizing: "border-box",
            fontFamily: "inherit",
            outline: "none",
            lineHeight: 1.5,
          }}
          onFocus={e => (e.target.style.borderColor = "#2563eb")}
          onBlur={e => (e.target.style.borderColor = "#d1d5db")}
        />

        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setText(ex)}
              style={{
                fontSize: 11,
                padding: "3px 9px",
                border: "1px solid #e5e7eb",
                borderRadius: 5,
                background: "#f9fafb",
                cursor: "pointer",
                color: "#6b7280",
              }}
            >
              Example {i + 1}
            </button>
          ))}
        </div>

        {error && (
          <p style={{ color: "#dc2626", fontSize: 12, marginTop: 8 }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || text.trim().length < 10}
          style={{
            marginTop: 12,
            padding: "10px 0",
            width: "100%",
            background: loading || text.trim().length < 10 ? "#93c5fd" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: loading || text.trim().length < 10 ? "not-allowed" : "pointer",
            transition: "background 0.15s",
          }}
        >
          {loading ? "⏳ AI Processing..." : "Submit to AI Agent →"}
        </button>
      </form>
    </div>
  );
};
