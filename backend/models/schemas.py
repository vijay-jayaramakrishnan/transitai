from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class IncidentCategory(str, Enum):
    DELAY = "Delay"
    CAPACITY = "Capacity"
    SAFETY = "Safety"
    FAULT = "Fault"
    GENERAL = "General"


class SeverityLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class ReportRequest(BaseModel):
    raw_text: str = Field(..., min_length=10, description="Freeform incident report text")
    reporter_id: Optional[str] = None


class ParsedEntities(BaseModel):
    location: str
    issue: str
    vehicles_affected: Optional[int] = None
    estimated_delay_minutes: Optional[int] = None
    passengers_affected: Optional[int] = None


class Incident(BaseModel):
    id: str
    raw_text: str
    location: str
    issue: str
    category: IncidentCategory
    severity: SeverityLevel
    severity_score: int
    recommended_action: str
    reasoning: str
    reporter_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "Open"


class InsightResponse(BaseModel):
    total_incidents: int
    by_severity: dict
    by_category: dict
    top_locations: list
    avg_severity_score: float
