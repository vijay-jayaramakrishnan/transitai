# TransitAI — AI-Powered Transport Operations Copilot

> Microsoft AI Hackathon Submission | Azure OpenAI + FastAPI + React

TransitAI is an agentic AI platform that converts unstructured incident reports into structured, prioritized, actionable intelligence — enabling transport operators to respond faster and reduce service disruptions.

---

## Architecture

```
React Dashboard  →  FastAPI Backend  →  TransitOpsAgent
                                              │
                                    ┌─────────┴──────────┐
                                    │  ParserSkill        │  Azure OpenAI
                                    │  ClassifierSkill    │  GPT-4o
                                    │  SeveritySkill      │
                                    │  RecommenderSkill   │  Azure OpenAI
                                    │  StorageSkill       │  Cosmos DB
                                    └─────────────────────┘
```

---

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_KEY to .env
# Set USE_MOCK_DB=true to skip Cosmos DB setup
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm start
```

Dashboard: http://localhost:3000

---

## Project Structure

```
transitai/
├── backend/
│   ├── main.py                  # FastAPI app + routes
│   ├── config.py                # Environment config
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/schemas.py        # Pydantic models
│   ├── db/store.py              # Cosmos DB / in-memory store
│   └── agent/
│       ├── orchestrator.py      # TransitOpsAgent
│       └── skills/
│           ├── base.py          # BaseSkill interface
│           ├── parser.py        # Entity extraction (Azure OpenAI)
│           ├── classifier.py    # Incident classification (Azure OpenAI)
│           ├── severity.py      # Severity scoring (rule-based)
│           ├── recommender.py   # Action recommendation (Azure OpenAI)
│           └── storage.py       # Persistence
└── frontend/
    └── src/
        ├── App.tsx
        ├── types/index.ts
        ├── services/api.ts
        └── components/
            ├── Dashboard.tsx    # Main layout + charts
            ├── ReportForm.tsx   # Incident submission
            ├── IncidentCard.tsx # Expandable incident row
            └── SeverityBadge.tsx
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/report` | Submit incident report for AI processing |
| GET | `/incidents` | List all incidents (filterable by severity) |
| GET | `/insights` | Aggregated analytics |
| GET | `/health` | Health check |

See [docs/api.md](docs/api.md) for full request/response examples.

---

## Agent Skills

See [docs/skills.md](docs/skills.md) for detailed skill documentation.

| Skill | Type | Description |
|-------|------|-------------|
| ParserSkill | Azure OpenAI | Extracts location, issue, entities |
| ClassifierSkill | Azure OpenAI | Assigns incident category |
| SeveritySkill | Rule-based | Scores severity 1–10 |
| RecommenderSkill | Azure OpenAI | Generates operator action |
| StorageSkill | Cosmos DB | Persists incident record |

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `AZURE_OPENAI_ENDPOINT` | Your Azure OpenAI resource endpoint |
| `AZURE_OPENAI_KEY` | API key |
| `AZURE_OPENAI_DEPLOYMENT` | Model deployment name (e.g. `gpt-4o`) |
| `COSMOS_ENDPOINT` | Azure Cosmos DB endpoint |
| `COSMOS_KEY` | Cosmos DB key |
| `USE_MOCK_DB` | `true` to use in-memory store (no Cosmos needed) |

---

## Tech Stack

- **AI**: Azure OpenAI GPT-4o
- **Backend**: Python 3.11 + FastAPI + Pydantic
- **Frontend**: React 18 + TypeScript + Recharts
- **Database**: Azure Cosmos DB (or in-memory mock)
- **Analytics**: Power BI (via Cosmos DB connector)
