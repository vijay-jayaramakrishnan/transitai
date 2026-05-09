import logging
from agent.skills.parser import ParserSkill
from agent.skills.classifier import ClassifierSkill
from agent.skills.severity import SeveritySkill
from agent.skills.recommender import RecommenderSkill
from agent.skills.storage import StorageSkill
from models.schemas import Incident

logger = logging.getLogger(__name__)


class TransitOpsAgent:
    """
    Agentic orchestrator for transport incident processing.
    Runs skills sequentially, passing enriched context through the pipeline.
    """

    def __init__(self):
        self._skills = [
            ParserSkill(),
            ClassifierSkill(),
            SeveritySkill(),
            RecommenderSkill(),
            StorageSkill(),
        ]

    def process(self, raw_text: str, reporter_id: str | None = None) -> Incident:
        context: dict = {"raw_text": raw_text, "reporter_id": reporter_id}

        for skill in self._skills:
            logger.info(f"[Agent] Running skill: {skill.name}")
            try:
                context = skill.run(context)
            except Exception as e:
                logger.error(f"[Agent] Skill '{skill.name}' failed: {e}")
                raise RuntimeError(
                    f"Agent pipeline failed at '{skill.name}': {e}"
                ) from e

        logger.info(f"[Agent] Pipeline complete. Incident ID: {context['incident'].id}")
        return context["incident"]


agent = TransitOpsAgent()
