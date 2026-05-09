# TransitAI — Agent Skills Reference

## Overview

TransitAI uses an agentic pipeline architecture where the `TransitOpsAgent`
orchestrates five modular skills. Each skill receives a shared `context`
dictionary, enriches it, and passes it to the next skill in the chain.

---

## Skill 1: ParserSkill

**Purpose:** Extract structured entities from freeform incident text.

**Input:** `context.raw_text` — unstructured incident report string

**Output:** `context.parsed`
```json
{
  "location": "Main St & 5th Ave",
  "issue": "Bus engine failure causing 25-minute delay",
  "vehicles_affected": 1,
  "estimated_delay_minutes": 25,
  "passengers_affected": 80
}
```

**Logic:** Calls Azure OpenAI GPT-4o with a JSON-mode prompt to extract named entities.

---

## Skill 2: ClassifierSkill

**Purpose:** Classify the incident into a normalized category.

**Input:** `context.raw_text` + `context.parsed.issue`

**Output:**
- `context.category` — one of: `Delay | Capacity | Safety | Fault | General`
- `context.category_confidence` — float 0.0–1.0

**Logic:** Zero-shot classification via Azure OpenAI with structured JSON output.

---

## Skill 3: SeveritySkill

**Purpose:** Assign severity level and numeric score (1–10).

**Input:** `context.category` + `context.parsed`

**Output:**
- `context.severity` — `Low | Medium | High | Critical`
- `context.severity_score` — integer 1–10
- `context.severity_reasoning` — explanation string

**Logic:** Rule-based engine with keyword boosters:
| Rule | Score Adjustment |
|------|-----------------|
| Base score by category | See table below |
| Critical keywords (accident, fire, smoke…) | +2, forces Critical |
| Scale keywords (major, system-wide…) | +1 |
| >200 passengers affected | +1 |
| >30 min delay | +1, escalates Medium → High |

| Category | Base Level | Base Score |
|----------|-----------|-----------|
| Safety   | Critical  | 9 |
| Fault    | High      | 7 |
| Capacity | High      | 6 |
| Delay    | Medium    | 5 |
| General  | Low       | 2 |

---

## Skill 4: RecommenderSkill

**Purpose:** Generate specific, actionable operator recommendations.

**Input:** Full enriched context (location, category, severity, delay, passengers)

**Output:**
- `context.recommended_action` — 1-2 sentence action string
- `context.reasoning` — 1 sentence justification

**Logic:** Role-prompted Azure OpenAI completion. Returns specific resource types,
notification targets, and service changes rather than generic advice.

---

## Skill 5: StorageSkill

**Purpose:** Persist the fully enriched incident to the database.

**Input:** All context fields

**Output:** `context.incident` — validated `Incident` Pydantic model

**Logic:** Creates UUID, timestamps, builds the `Incident` object, and
saves via `IncidentStore` (in-memory mock or Azure Cosmos DB per config).
