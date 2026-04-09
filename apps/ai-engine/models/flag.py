from sqlalchemy import Column, String, DateTime
from database import Base
from datetime import datetime

class AnomalyFlag(Base):
    """
    Writable table for tracking outputs of AI detection rules
    """
    __tablename__ = "AnomalyFlag"
    
    id = Column(String, primary_key=True)
    flag_id = Column(String, unique=True)
    type = Column(String)
    entity_id = Column(String)
    entity_type = Column(String)
    severity = Column(String)
    detail = Column(String)
    recommended_action = Column(String)
    status = Column(String, default="OPEN")
    
    reviewed_by = Column(String, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
