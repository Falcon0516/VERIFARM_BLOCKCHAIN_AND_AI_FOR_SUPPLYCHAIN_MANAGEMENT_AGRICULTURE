from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class AnomalyFlagBase(BaseModel):
    flag_id: str
    type: str
    entity_id: str
    entity_type: str
    severity: str
    detail: str
    recommended_action: str
    status: str = "OPEN"

class AnomalyFlagCreate(AnomalyFlagBase):
    pass

class AnomalyFlagResponse(AnomalyFlagBase):
    id: str
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class FlagAcknowledge(BaseModel):
    notes: Optional[str] = None
    status: str = "REVIEWED"
