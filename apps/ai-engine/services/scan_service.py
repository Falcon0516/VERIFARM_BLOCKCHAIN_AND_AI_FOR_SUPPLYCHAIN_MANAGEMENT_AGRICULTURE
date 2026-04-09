import logging
from sqlalchemy.orm import Session
from detectors import (
    MSPPatternDetector, 
    QuantitySpikeDetector, 
    CommissionSuppressionDetector,
    RouteDeviationDetector,
    YieldAnomalyDetector,
    GhostFarmerDetector
)
from models.flag import AnomalyFlag
from services.notification_service import notification_service
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)

class ScanService:
    def __init__(self):
        self.detectors = [
            MSPPatternDetector(),
            QuantitySpikeDetector(),
            CommissionSuppressionDetector(),
            RouteDeviationDetector(),
            YieldAnomalyDetector(),
            GhostFarmerDetector()
        ]

    def run_scan(self, db: Session, specific_detectors: list = None) -> list[dict]:
        all_flags = []
        detectors_to_run = specific_detectors if specific_detectors is not None else self.detectors
        
        for detector in detectors_to_run:
            try:
                flags = detector.detect(db)
                all_flags.extend(flags)
            except Exception as e:
                logger.error(f"Detector {detector.__class__.__name__} failed: {e}")
        
        # Deduplicate
        new_flags_data = self.deduplicate(all_flags, db)

        
        # Store new flags in PostgreSQL via direct DB insert
        stored_flags = []
        for flag_data in new_flags_data:
            # Add uuid internal ID
            flag_obj = AnomalyFlag(
                id=str(uuid.uuid4()),
                flag_id=flag_data["flag_id"],
                type=flag_data["type"],
                entity_id=flag_data["entity_id"],
                entity_type=flag_data["entity_type"],
                severity=flag_data["severity"],
                detail=flag_data["detail"],
                recommended_action=flag_data["recommended_action"],
                status=flag_data["status"],
                created_at=flag_data["created_at"]
            )
            db.add(flag_obj)
            stored_flags.append(flag_data)
        
        db.commit()
        
        # Notify Node.js backend via HTTP for WebSocket push
        if stored_flags:
            notification_service.notify_backend(stored_flags)
            
        return stored_flags

    def deduplicate(self, flags: list[dict], db: Session) -> list[dict]:
        """
        Check if an OPEN flag already exists for this entity + type
        """
        new_detects = []
        for f in flags:
            existing = db.query(AnomalyFlag).filter(
                AnomalyFlag.entity_id == f["entity_id"],
                AnomalyFlag.type == f["type"],
                AnomalyFlag.status == "OPEN"
            ).first()
            
            if not existing:
                new_detects.append(f)
        
        return new_detects

scan_service = ScanService()
