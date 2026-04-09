from sqlalchemy import Column, String, Float, DateTime, Boolean, ARRAY
from database import Base
from datetime import datetime

class Farmer(Base):
    __tablename__ = "Farmer"
    
    id = Column(String, primary_key=True)
    farmer_id = Column(String, unique=True)
    aadhaar_hash = Column(String)
    name = Column(String)
    mobile_hash = Column(String)
    village = Column(String)
    taluk = Column(String)
    district = Column(String)
    state = Column(String)
    pin_code = Column(String)
    
    land_area_acres = Column(Float)
    
    trust_score = Column(Float)
    trust_badge = Column(String)
    status = Column(String)
    
    created_at = Column(DateTime, default=datetime.utcnow)
