from abc import ABC, abstractmethod
import uuid
from datetime import datetime

class BaseDetector(ABC):
    @abstractmethod
    def detect(self, db_session) -> list[dict]:
        """Returns list of anomaly flag dicts"""
        pass
    
    def generate_flag_id(self) -> str:
        return f"FLG-{uuid.uuid4().hex[:8].upper()}"

    def create_flag(self, type: str, entity_id: str, entity_type: str, severity: str, detail: str, recommended_action: str) -> dict:
        return {
            "flag_id": self.generate_flag_id(),
            "type": type,
            "entity_id": entity_id,
            "entity_type": entity_type,
            "severity": severity,
            "detail": detail,
            "recommended_action": recommended_action,
            "status": "OPEN",
            "created_at": datetime.utcnow()
        }
