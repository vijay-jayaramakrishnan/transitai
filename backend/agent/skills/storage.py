import uuid
from datetime import datetime
from agent.skills.base import BaseSkill
from models.schemas import Incident
from db.store import store


class StorageSkill(BaseSkill):
    name = "storage"

    def run(self, context: dict) -> dict:
        incident = Incident(
            id=str(uuid.uuid4()),
            raw_text=context["raw_text"],
            location=context["parsed"]["location"],
            issue=context["parsed"]["issue"],
            category=context["category"],
            severity=context["severity"],
            severity_score=context["severity_score"],
            recommended_action=context["recommended_action"],
            reasoning=context["reasoning"],
            reporter_id=context.get("reporter_id"),
            created_at=datetime.utcnow(),
        )
        store.save(incident)
        return {**context, "incident": incident}
