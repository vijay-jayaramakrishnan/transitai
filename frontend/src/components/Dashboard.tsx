import React, { useEffect, useState, useCallback } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { fetchIncidents, fetchInsights } from "../services/api";
import type { Incident, Insights } from "../types";
import { ReportForm } from "./ReportForm";
import { IncidentCard } from "./IncidentCard";

const SEVERITY_COLORS: Record<string, string> = {
  Low:      "#10b981",
  Medium:   "#f59e0b",
  High:     "#ef4444",
  Critical: "#7f1d1d",
};

const KPI: React.FC<{ label: string; value: string | number; sub?: string }> = ({ label, value, sub }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, opacity: 0.55 }}>{sub}</div>}
  </div>
);

export const Dashboard: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [severityFilter, setSeverityFilter] = useState("");
  const [loadingInit, setLoadingInit] = useState(true);

  const reload = useCallback(async () => {
    const [inc, ins] = await Promise.all([
      fetchIncidents(severityFilter || undefined),
      fetchInsights(),
    ]);
    setIncidents(inc);
    setInsights(ins);
    setLoadingInit(false);
  }, [severityFilter]);

  useEffect(() => { reload(); }, [reload]);

  const handleNew = (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
    fetchInsights().then(setInsights);
  };

  const pieData = insights
    ? Object.entries(insights.by_severity).map(([name, value]) => ({ name, value }))
    : [];

  const barData = insights
    ? Object.entries(insights.by_category).map(([name, value]) => ({ name, value }))
    : [];

  const criticalCount = insights?.by_severity?.["Critical"] ?? 0;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "system-ui, -apple-system, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "#1e3a5f", color: "#fff", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>
            🚆 TransitAI Operations
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 12, opacity: 0.65 }}>
            AI-Powered Incident Management • Microsoft AI Hackathon
          </p>
        </div>
        {insights && (
          <div style={{ display: "flex", gap: 32, color: "#fff" }}>
            <KPI label="Total Incidents" value={insights.total_incidents} />
            <KPI label="Avg Severity" value={`${insights.avg_severity_score}/10`} />
            <KPI label="Critical" value={criticalCount} sub="open now" />
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: 24, display: "grid", gridTemplateColumns: "360px 1fr", gap: 24, alignItems: "start" }}>

        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <ReportForm onSubmitted={handleNew} />

          {/* Severity pie */}
          {pieData.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 12, padding: 20, border: "1px solid #e5e7eb" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, color: "#374151" }}>Severity Distribution</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="50%"
                    outerRadius={70}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {pieData.map(entry => (
                      <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name] || "#6b7280"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category bar */}
          {barData.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 12, padding: 20, border: "1px solid #e5e7eb" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, color: "#374151" }}>Incidents by Category</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={barData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Top locations */}
          {insights && insights.top_locations.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 12, padding: 20, border: "1px solid #e5e7eb" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, color: "#374151" }}>Top Incident Locations</h3>
              {insights.top_locations.map((loc, i) => (
                <div key={loc.location} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: i < insights.top_locations.length - 1 ? "1px solid #f3f4f6" : "none" }}>
                  <span style={{ fontSize: 13, color: "#374151" }}>{loc.location}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#2563eb" }}>{loc.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column — live feed */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 17, color: "#111827" }}>
              Live Incident Feed
              <span style={{ marginLeft: 8, fontSize: 14, color: "#6b7280", fontWeight: 400 }}>
                ({incidents.length} incidents)
              </span>
            </h2>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}
              style={{ padding: "6px 12px", border: "1px solid #d1d5db", borderRadius: 6, fontSize: 13, background: "#fff" }}
            >
              <option value="">All Severities</option>
              {["Critical", "High", "Medium", "Low"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {loadingInit ? (
            <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>Loading…</div>
          ) : incidents.length === 0 ? (
            <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🚌</div>
              <p style={{ margin: 0 }}>No incidents yet. Submit a report to get started.</p>
            </div>
          ) : (
            incidents.map(inc => <IncidentCard key={inc.id} incident={inc} />)
          )}
        </div>
      </div>
    </div>
  );
};
