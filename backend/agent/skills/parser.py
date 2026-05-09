import json
from openai import AzureOpenAI
from agent.skills.base import BaseSkill
from config import (
    AZURE_OPENAI_ENDPOINT,
    AZURE_OPENAI_KEY,
    AZURE_OPENAI_DEPLOYMENT,
    AZURE_OPENAI_API_VERSION,
)

PARSER_PROMPT = """
You are a transport incident data extractor. Parse the incident report and return a JSON object with:
- location: specific station, route, or area mentioned
- issue: concise description of the problem (1 sentence)
- vehicles_affected: number of vehicles affected (null if unknown)
- estimated_delay_minutes: estimated delay in minutes (null if unknown)
- passengers_affected: estimated passengers affected (null if unknown)

Return ONLY valid JSON. No explanation.
"""


class ParserSkill(BaseSkill):
    name = "parser"

    def __init__(self):
        self._client = AzureOpenAI(
            azure_endpoint=AZURE_OPENAI_ENDPOINT,
            api_key=AZURE_OPENAI_KEY,
            api_version=AZURE_OPENAI_API_VERSION,
        )

    def run(self, context: dict) -> dict:
        response = self._client.chat.completions.create(
            model=AZURE_OPENAI_DEPLOYMENT,
            messages=[
                {"role": "system", "content": PARSER_PROMPT},
                {"role": "user", "content": context["raw_text"]},
            ],
            response_format={"type": "json_object"},
            temperature=0,
        )
        parsed = json.loads(response.choices[0].message.content)
        return {**context, "parsed": parsed}
