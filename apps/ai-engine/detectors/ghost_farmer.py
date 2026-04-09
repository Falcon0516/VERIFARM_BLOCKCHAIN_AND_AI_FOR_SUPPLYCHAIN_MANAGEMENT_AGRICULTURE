from .base_detector import BaseDetector
from models.farmer import Farmer
from sqlalchemy import func

class GhostFarmerDetector(BaseDetector):
    def detect(self, db) -> list[dict]:
        # Expensive aggregations query, executed less frequently by scheduler
        duplicates = db.query(Farmer.aadhaar_hash, func.count(Farmer.id).label('count'))\
            .group_by(Farmer.aadhaar_hash)\
            .having(func.count(Farmer.id) > 1)\
            .all()
        
        flags = []
        for aadhaar_hash, count in duplicates:
            if not aadhaar_hash: continue
            
            farmers = db.query(Farmer).filter(Farmer.aadhaar_hash == aadhaar_hash).all()
            farmer_ids = [f.farmer_id for f in farmers]
            
            # Redact full hash for payload transmission safety
            display_hash = aadhaar_hash[:8] + "..." if len(aadhaar_hash) > 8 else aadhaar_hash
            
            flags.append(self.create_flag(
                type="GHOST_FARMER",
                entity_id=display_hash,
                entity_type="FARMER",
                severity="CRITICAL",
                detail=f"Same Aadhaar hash found in {count} separate farmer profiles: {', '.join(farmer_ids)}",
                recommended_action="Suspend duplicate IDs immediately. Initiate physical verification."
            ))
            
        return flags
