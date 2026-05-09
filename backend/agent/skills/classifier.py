import json
from openai import AzureOpenAI
from agent.skills.base import BaseSkill
from config import (
    AZURE_OPENAI_ENDPOINT,
    AZURE_OPENAI_KEY,
    AZURE_OPENAI_DEPLOYMENT,
    AZURE_OPENAI_API_VERSION,
)

CLASSIFIER_PROMPT = """
Classify the transport incident into exactly ONE category:
- Delay: service running late, schedule disruption
- Capacity: overcrowding, full vehicles, insufficient capacity
- Safety: accidents, injuries, security threats, medical emergencies
- Fault: mechanical, electrical, or infrastructure failures
- General: complaints, information requests, other

Return JSON: {"category": "<category>", "confidence": <0.0-1.0>}
"""


class ClassifierSkill(BaseSkill):
    name = "classifier"

    def __init__(self):
        self._client = AzureOpenAI(
            azure_endpoint=AZURE_OPENAI_ENDPOINT,
            api_key=AZURE_OPENAI_KEY,
            api_version=AZURE_OPENAI_API_VERSION,
        )

    def run(self, context: dict) -> dict:
        issue_text = (
            f"{context['raw_text']}\n\nExtracted issue: {context['parsed']['issue']}"
        )
        response = self._client.chat.completions.create(
            model=AZURE_OPENAI_DEPLOYMENT,
            messages=[
                {"role": "system", "content": CLASSIFIER_PROMPT},
                {"role": "user", "content": issue_text},
            ],
            response_format={"type": "json_object"},
            temperature=0,
        )
        result = json.loads(response.choices[0].message.content)
        return {
            **context,
            "category": result["category"],
            "category_confidence": result["confidence"],
        }
