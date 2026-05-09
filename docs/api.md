# TransitAI API Reference

Base URL: `http://localhost:8000`

---

## POST /report

Submit a freeform incident report for AI processing.

**Request**
```json
{
  "raw_text": "Route 42 bus broke down at Main St & 5th Ave. Engine failure. 80 passengers stranded, 25 min delay.",
  "reporter_id": "operator-001"
}
```

**Response (201)**
```json
{
  "id": "a3f8c2d1-4e5b-4c6a-8f7e-1b2c3d4e5f6a",
  "raw_text": "Route 42 bus broke down...",
  "location": "Main St & 5th Ave",
  "issue": "Bus engine failure causing ongoing 25-minute delay with 80 passengers stranded",
  "category": "Fault",
  "severity": "High",
  "severity_score": 8,
  "recommended_action": "Dispatch maintenance crew to Main St & 5th Ave immediately and deploy a replacement bus on Route 42.",
  "reasoning": "Mechanical fault with 80 passengers stranded warrants immediate response.",
  "reporter_id": "operator-001",
  "created_at": "2026-05-09T10:23:45.123Z",
  "status": "Open"
}
```

---

## GET /incidents

Retrieve stored incidents.

**Query params:**
- `limit` (int, default 50)
- `severity` (string: Low | Medium | High | Critical)

```bash
curl http://localhost:8000/incidents
curl "http://localhost:8000/incidents?severity=Critical&limit=10"
```

---

## GET /insights

Aggregate analytics for the dashboard.

**Response**
```json
{
  "total_incidents": 24,
  "by_severity": { "High": 9, "Medium": 8, "Critical": 4, "Low": 3 },
  "by_category": { "Fault": 8, "Delay": 7, "Capacity": 5, "Safety": 3, "General": 1 },
  "top_locations": [
    { "location": "Central Station", "count": 6 },
    { "location": "Route 42", "count": 4 }
  ],
  "avg_severity_score": 6.8
}
```

---

## GET /health

```bash
curl http://localhost:8000/health
# {"status": "ok", "service": "TransitAI"}
```
