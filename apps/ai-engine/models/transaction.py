from sqlalchemy import Column, String, Float, DateTime, Boolean, Integer, JSON
from database import Base
from datetime import datetime

class MandiTransaction(Base):
    __tablename__ = "MandiTransaction"
    
    id = Column(String, primary_key=True)
    txn_id = Column(String, unique=True)
    token_id = Column(String)
    farmer_id = Column(String)
    trader_id = Column(String)
    mandi_id = Column(String)
    crop = Column(String)
    district = Column(String)
    
    quantity_kg = Column(Float)
    price_per_quintal = Column(Float)
    msp_at_time = Column(Float)
    mandi_avg_at_time = Column(Float)
    
    total_amount = Column(Float)
    commission_declared = Column(Float)
    net_farmer_amount = Column(Float)
    
    payment_mode = Column(String)
    validation_status = Column(String)
    block_reason = Column(String)
    
    timestamp = Column(DateTime, default=datetime.utcnow)
    location = Column(String)
    blockchain_synced = Column(Boolean)

class HarvestToken(Base):
    __tablename__ = "HarvestToken"
    
    id = Column(String, primary_key=True)
    token_id = Column(String, unique=True)
    farmer_id = Column(String)
    crop = Column(String)
    declared_qty_kg = Column(Float)
    verified_qty_kg = Column(Float)
    district = Column(String)
    location = Column(String)
    status = Column(String)
    variation_pct = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

class CustodyRecord(Base):
    __tablename__ = "CustodyRecord"
    
    id = Column(String, primary_key=True)
    custody_id = Column(String, unique=True)
    token_id = Column(String)
    transporter_id = Column(String)
    vehicle_number = Column(String)
    status = Column(String)
    
    expected_dest_gps = Column(String)
    delivery_gps = Column(String)
    
    route_deviation = Column(Boolean)
    
    created_at = Column(DateTime, default=datetime.utcnow)

class ProcessingRecord(Base):
    __tablename__ = "ProcessingRecord"
    
    id = Column(String, primary_key=True)
    batch_id = Column(String, unique=True)
    source_token_id = Column(String)
    processor_id = Column(String)
    process_type = Column(String)
    
    input_qty_kg = Column(Float)
    output_qty_kg = Column(Float)
    yield_pct = Column(Float)
    
    status = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
