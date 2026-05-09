import React from "react";
import type { Severity } from "../types";

const styles: Record<Severity, React.CSSProperties> = {
  Low:      { background: "#d1fae5", color: "#065f46" },
  Medium:   { background: "#fef3c7", color: "#92400e" },
  High:     { background: "#fee2e2", color: "#991b1b" },
  Critical: { background: "#7f1d1d", color: "#ffffff" },
};

interface Props {
  severity: Severity;
}

export const SeverityBadge: React.FC<Props> = ({ severity }) => (
  <span
    style={{
      ...styles[severity],
      padding: "2px 10px",
      borderRadius: 12,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 0.5,
      textTransform: "uppercase",
    }}
  >
    {severity}
  </span>
);
