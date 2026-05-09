export type Severity = "Low" | "Medium" | "High" | "Critical";
export type Category = "Delay" | "Capacity" | "Safety" | "Fault" | "General";

export interface Incident {
  id: string;
  raw_text: string;
  location: string;
  issue: string;
  category: Category;
  severity: Severity;
  severity_score: number;
  recommended_action: string;
  reasoning: string;
  reporter_id?: string;
  created_at: string;
  status: string;
}

export interface Insights {
  total_incidents: number;
  by_severity: Record<string, number>;
  by_category: Record<string, number>;
  top_locations: { location: string; count: number }[];
  avg_severity_score: number;
}
