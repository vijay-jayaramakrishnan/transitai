from agent.skills.base import BaseSkill

SEVERITY_RULES = {
    "Safety":   {"level": "Critical", "base_score": 9},
    "Fault":    {"level": "High",     "base_score": 7},
    "Capacity": {"level": "High",     "base_score": 6},
    "Delay":    {"level": "Medium",   "base_score": 5},
    "General":  {"level": "Low",      "base_score": 2},
}

CRITICAL_KEYWORDS = ["accident", "injury", "fire", "evacuation", "collision", "medical", "smoke"]
HIGH_KEYWORDS = ["major", "complete", "all", "entire", "system-wide", "multiple"]


class SeveritySkill(BaseSkill):
    name = "severity"

    def run(self, context: dict) -> dict:
        category = context["category"]
        raw_text = context["raw_text"].lower()
        parsed = context["parsed"]

        rule = SEVERITY_RULES.get(category, {"level": "Low", "base_score": 3})
        score = rule["base_score"]
        level = rule["level"]

        if any(kw in raw_text for kw in CRITICAL_KEYWORDS):
            score = min(10, score + 2)
            level = "Critical"

        if any(kw in raw_text for kw in HIGH_KEYWORDS):
            score = min(10, score + 1)

        if parsed.get("passengers_affected") and parsed["passengers_affected"] > 200:
            score = min(10, score + 1)

        if parsed.get("estimated_delay_minutes") and parsed["estimated_delay_minutes"] > 30:
            score = min(10, score + 1)
            if level == "Medium":
                level = "High"

        reasoning = (
            f"Category '{category}' with base score {rule['base_score']}. "
            f"Adjusted to {score}/10 based on keyword analysis and impact scale."
        )

        return {
            **context,
            "severity": level,
            "severity_score": score,
            "severity_reasoning": reasoning,
        }
