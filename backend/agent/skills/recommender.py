import json
from openai import AzureOpenAI
from agent.skills.base import BaseSkill
from config import (
    AZURE_OPENAI_ENDPOINT,
    AZURE_OPENAI_KEY,
    AZURE_OPENAI_DEPLOYMENT,
    AZURE_OPENAI_API_VERSION,
)

RECOMMENDER_PROMPT = """
You are a senior transport operations manager. Based on the incident details, provide:
1. A specific recommended_action (1-2 sentences, actionable)
2. Brief reasoning (1 sentence)

Return JSON: {"recommended_action": "...", "reasoning": "..."}

Be specific — name the type of resource to deploy, who to notify, or what service change to make.
"""


class RecommenderSkill(BaseSkill):
    name = "recommender"

    def __init__(self):
        self._client = AzureOpenAI(
            azure_endpoint=AZURE_OPENAI_ENDPOINT,
            api_key=AZURE_OPENAI_KEY,
            api_version=AZURE_OPENAI_API_VERSION,
        )

    def run(self, context: dict) -> dict:
        summary = (
            f"Location: {context['parsed']['location']}\n"
            f"Issue: {context['parsed']['issue']}\n"
            f"Category: {context['category']}\n"
            f"Severity: {context['severity']} ({context['severity_score']}/10)\n"
            f"Delay: {context['parsed'].get('estimated_delay_minutes', 'unknown')} min\n"
            f"Passengers: {context['parsed'].get('passengers_affected', 'unknown')}"
        )
        response = self._client.chat.completions.create(
            model=AZURE_OPENAI_DEPLOYMENT,
            messages=[
                {"role": "system", "content": RECOMMENDER_PROMPT},
                {"role": "user", "content": summary},
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        result = json.loads(response.choices[0].message.content)
        return {
            **context,
            "recommended_action": result["recommended_action"],
            "reasoning": result["reasoning"],
        }
