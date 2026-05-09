from abc import ABC, abstractmethod


class BaseSkill(ABC):
    """Base interface for all TransitAI agent skills."""

    @property
    @abstractmethod
    def name(self) -> str:
        pass

    @abstractmethod
    def run(self, context: dict) -> dict:
        pass
