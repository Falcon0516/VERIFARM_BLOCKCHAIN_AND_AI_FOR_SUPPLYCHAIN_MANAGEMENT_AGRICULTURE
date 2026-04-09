from .base_detector import BaseDetector
from models.transaction import MandiTransaction
from sqlalchemy import distinct
from datetime import datetime, timedelta

class MSPPatternDetector(BaseDetector):
    def detect(self, db) -> list[dict]:
        traders = db.query(distinct(MandiTransaction.trader_id)).all()
        flags = []
        for trader_tuple in traders:
            trader_id = trader_tuple[0]
            if not trader_id: continue
            
            txns = db.query(MandiTransaction).filter(
                MandiTransaction.trader_id == trader_id,
                MandiTransaction.timestamp >= datetime.utcnow() - timedelta(days=30)
            ).all()
            
            if len(txns) == 0: continue
            
            below_msp = [t for t in txns if t.price_per_quintal < t.msp_at_time]
            ratio = len(below_msp) / len(txns)
            
            if ratio > 0.30:
                flags.append(self.create_flag(
                    type="BELOW_MSP_PATTERN",
                    entity_id=trader_id,
                    entity_type="TRADER",
                    severity="HIGH" if ratio > 0.5 else "MEDIUM",
                    detail=f"{len(below_msp)} of last {len(txns)} transactions below MSP ({ratio*100:.1f}%)",
                    recommended_action="Suspend trading license pending review. Contact district agriculture officer."
                ))
        return flags
