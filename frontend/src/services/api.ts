import type { Incident, Insights } from "../types";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export async function submitReport(
  rawText: string,
  reporterId?: string
): Promise<Incident> {
  const res = await fetch(`${BASE_URL}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ raw_text: rawText, reporter_id: reporterId }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "Failed to submit report");
  }
  return res.json();
}

export async function fetchIncidents(severity?: string): Promise<Incident[]> {
  const url = severity
    ? `${BASE_URL}/incidents?severity=${severity}`
    : `${BASE_URL}/incidents`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch incidents");
  return res.json();
}

export async function fetchInsights(): Promise<Insights> {
  const res = await fetch(`${BASE_URL}/insights`);
  if (!res.ok) throw new Error("Failed to fetch insights");
  return res.json();
}
