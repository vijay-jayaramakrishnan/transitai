import logging
from collections import Counter
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models.schemas import ReportRequest, Incident, InsightResponse
from agent.orchestrator import agent
from db.store import store

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="TransitAI API",
    description="AI-powered transport incident management",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "TransitAI"}


@app.post("/report", response_model=Incident, status_code=201)
def submit_report(request: ReportRequest):
    """Submit a freeform incident report. The AI agent processes and stores it."""
    try:
        incident = agent.process(request.raw_text, request.reporter_id)
        return incident
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/incidents", response_model=list[Incident])
def get_incidents(limit: int = 50, severity: str | None = None):
    """Retrieve stored incidents, optionally filtered by severity."""
    if severity:
        return store.get_by_severity(severity)
    return store.get_all(limit=limit)


@app.get("/insights", response_model=InsightResponse)
def get_insights():
    """Aggregate analytics for the operations dashboard."""
    incidents = store.get_all(limit=1000)
    if not incidents:
        return InsightResponse(
            total_incidents=0,
            by_severity={},
            by_category={},
            top_locations=[],
            avg_severity_score=0.0,
        )

    severities = Counter(i["severity"] for i in incidents)
    categories = Counter(i["category"] for i in incidents)
    locations = Counter(i["location"] for i in incidents)
    avg_score = sum(i["severity_score"] for i in incidents) / len(incidents)

    return InsightResponse(
        total_incidents=len(incidents),
        by_severity=dict(severities),
        by_category=dict(categories),
        top_locations=[
            {"location": loc, "count": cnt}
            for loc, cnt in locations.most_common(5)
        ],
        avg_severity_score=round(avg_score, 2),
    )
