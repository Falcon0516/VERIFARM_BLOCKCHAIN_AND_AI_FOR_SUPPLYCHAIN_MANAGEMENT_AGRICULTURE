from .base_detector import BaseDetector
from models.transaction import CustodyRecord
from datetime import datetime, timedelta
import math

class RouteDeviationDetector(BaseDetector):
    def haversine_km(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        R = 6371
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (math.sin(dlat/2)**2 + 
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2)
        return R * 2 * math.asin(math.sqrt(a))

    def detect(self, db) -> list[dict]:
        # Assumes smart contract already filtered naive deviations
        deviations = db.query(CustodyRecord).filter(
            CustodyRecord.route_deviation == True,
            CustodyRecord.created_at >= datetime.utcnow() - timedelta(hours=24)
        ).all()
        
        flags = []
        for c in deviations:
            if not c.expected_dest_gps or not c.delivery_gps: continue
            
            try:
                lat1, lon1 = map(float, c.expected_dest_gps.split(','))
                lat2, lon2 = map(float, c.delivery_gps.split(','))
                dist = self.haversine_km(lat1, lon1, lat2, lon2)
                
                # Minimum significance threshold to bother human inspectors
                if dist > 50:
                    flags.append(self.create_flag(
                        type="ROUTE_DEVIATION",
                        entity_id=c.transporter_id,
                        entity_type="TRANSPORTER",
                        severity="HIGH" if dist > 100 else "MEDIUM",
                        detail=f"Batch {c.token_id}: delivery location {dist:.1f}km from expected destination",
                        recommended_action="Investigate cargo diversion. Contact transporter and verify batch integrity."
                    ))
            except Exception:
                pass # Unparseable GPS String

        return flags
