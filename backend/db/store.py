from typing import List
from models.schemas import Incident
from config import USE_MOCK_DB, COSMOS_ENDPOINT, COSMOS_KEY, COSMOS_DATABASE, COSMOS_CONTAINER

_incidents: List[dict] = []


class IncidentStore:
    def __init__(self):
        self._use_mock = USE_MOCK_DB
        if not USE_MOCK_DB:
            from azure.cosmos import CosmosClient
            client = CosmosClient(COSMOS_ENDPOINT, COSMOS_KEY)
            db = client.get_database_client(COSMOS_DATABASE)
            self._container = db.get_container_client(COSMOS_CONTAINER)

    def save(self, incident: Incident) -> Incident:
        data = incident.model_dump(mode="json")
        if self._use_mock:
            _incidents.append(data)
        else:
            self._container.upsert_item(data)
        return incident

    def get_all(self, limit: int = 50) -> List[dict]:
        if self._use_mock:
            return sorted(_incidents, key=lambda x: x["created_at"], reverse=True)[:limit]
        query = f"SELECT TOP {limit} * FROM c ORDER BY c.created_at DESC"
        return list(self._container.query_items(query=query, enable_cross_partition_query=True))

    def get_by_severity(self, severity: str) -> List[dict]:
        if self._use_mock:
            return [i for i in _incidents if i["severity"] == severity]
        query = f"SELECT * FROM c WHERE c.severity = '{severity}'"
        return list(self._container.query_items(query=query, enable_cross_partition_query=True))


store = IncidentStore()
