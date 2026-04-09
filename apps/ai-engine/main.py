from fastapi import FastAPI, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from config import settings
from services.scan_service import scan_service
from models.flag import AnomalyFlag
from schemas.scan_request import ScanRequest
from schemas.anomaly_flag import AnomalyFlagResponse, FlagAcknowledge
from scheduler import start_scheduler, stop_scheduler
from datetime import datetime
from typing import List, Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="VeriFarm AI Anomaly Detection Engine")

@app.on_event("startup")
async def startup_event():
    start_scheduler()
    logger.info("VeriFarm AI Engine started")

@app.on_event("shutdown")
async def shutdown_event():
    stop_scheduler()
    logger.info("VeriFarm AI Engine shutting down")

# Auth middleware
async def verify_api_key(x_api_key: str = Header(None)):
    if x_api_key != settings.AI_ENGINE_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid AI Engine API Key"
        )
    return x_api_key

@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}

@app.post("/api/scan", dependencies=[Depends(verify_api_key)])
def run_scan_endpoint(request: ScanRequest, db: Session = Depends(get_db)):
    """
    Run anomaly scan based on type
    """
    logger.info(f"Manual scan triggered: {request.scan_type}")
    # In a real app, logic would filter detectors based on scan_type
    flags = scan_service.run_scan(db)
    return {"flags_found": len(flags), "flags": flags}

@app.get("/api/flags", response_model=List[AnomalyFlagResponse], dependencies=[Depends(verify_api_key)])
def get_flags(
    type: Optional[str] = None,
    severity: Optional[str] = None,
    entity_type: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(AnomalyFlag)
    if type:
        query = query.filter(AnomalyFlag.type == type)
    if severity:
        query = query.filter(AnomalyFlag.severity == severity)
    if entity_type:
        query = query.filter(AnomalyFlag.entity_type == entity_type)
    
    return query.order_by(AnomalyFlag.created_at.desc()).limit(limit).all()

@app.post("/api/flags/{flag_id}/acknowledge", dependencies=[Depends(verify_api_key)])
def acknowledge_flag(flag_id: str, ack: FlagAcknowledge, db: Session = Depends(get_db)):
    flag = db.query(AnomalyFlag).filter(AnomalyFlag.flag_id == flag_id).first()
    if not flag:
        raise HTTPException(status_code=404, detail="Flag not found")
    
    flag.status = ack.status
    flag.reviewed_at = datetime.utcnow()
    # In a real system, we'd get the user from the JWT/Header
    flag.reviewed_by = "AI_ENGINE_ADMIN" 
    
    db.commit()
    return {"message": f"Flag {flag_id} acknowledged", "status": flag.status}

@app.get("/api/stats", dependencies=[Depends(verify_api_key)])
def get_stats(db: Session = Depends(get_db)):
    today = datetime.utcnow().date()
    all_flags = db.query(AnomalyFlag).all()
    
    total_today = sum(1 for f in all_flags if f.created_at.date() == today)
    critical_count = sum(1 for f in all_flags if f.severity == "CRITICAL")
    
    by_type = {}
    for f in all_flags:
        by_type[f.type] = by_type.get(f.type, 0) + 1
        
    by_severity = {}
    for f in all_flags:
        by_severity[f.severity] = by_severity.get(f.severity, 0) + 1
        
    return {
        "total_flags_today": total_today,
        "by_type": by_type,
        "by_severity": by_severity,
        "critical_count": critical_count
    }
