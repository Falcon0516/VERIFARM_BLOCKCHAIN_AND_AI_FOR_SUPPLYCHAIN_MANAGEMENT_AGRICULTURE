from .base_detector import BaseDetector
from models.transaction import MandiTransaction
from sqlalchemy import distinct
from datetime import datetime, timedelta

class CommissionSuppressionDetector(BaseDetector):
    def detect(self, db) -> list[dict]:
        # Identify suspicious traders logging 0 or missing commissions
        traders = db.query(distinct(MandiTransaction.trader_id)).all()
        flags = []
        for trader_tuple in traders:
            trader_id = trader_tuple[0]
            if not trader_id: continue
            
            txns = db.query(MandiTransaction).filter(
                MandiTransaction.trader_id == trader_id,
                MandiTransaction.timestamp >= datetime.utcnow() - timedelta(days=7)
            ).all()
            
            zero_commission = [t for t in txns if t.commission_declared == 0 or t.commission_declared is None]
            
            if len(zero_commission) > 2:
                flags.append(self.create_flag(
                    type="COMMISSION_SUPPRESSION",
                    entity_id=trader_id,
                    entity_type="TRADER",
                    severity="HIGH",
                    detail=f"{len(zero_commission)} transactions with zero/null commission in last 7 days",
                    recommended_action="Audit trader's commission records. Possible undisclosed deductions."
                ))
        return flags
