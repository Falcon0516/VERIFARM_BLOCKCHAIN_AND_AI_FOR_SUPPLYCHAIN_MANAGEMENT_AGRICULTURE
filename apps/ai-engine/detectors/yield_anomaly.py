from .base_detector import BaseDetector
from models.transaction import ProcessingRecord
from datetime import datetime, timedelta

EXPECTED_YIELD_RANGES = {
    "ragi_milling": (82, 88),
    "rice_milling": (65, 70),
    "turmeric_drying": (20, 25),
    "tomato_paste": (35, 45),
    "mango_pulp": (55, 65)
}

class YieldAnomalyDetector(BaseDetector):
    def detect(self, db) -> list[dict]:
        records = db.query(ProcessingRecord).filter(
            ProcessingRecord.created_at >= datetime.utcnow() - timedelta(days=30)
        ).all()
        
        flags = []
        for rec in records:
            if not rec.process_type or rec.yield_pct is None: continue
            
            # Use crop_processtype string matching (standardizing keys)
            process_key = str(rec.process_type).lower()
            
            if process_key in EXPECTED_YIELD_RANGES:
                min_y, max_y = EXPECTED_YIELD_RANGES[process_key]
                # +/- 5% tolerance bounds as specified
                lower_bound, upper_bound = min_y - 5.0, max_y + 5.0
                
                if rec.yield_pct < lower_bound or rec.yield_pct > upper_bound:
                    severity = "CRITICAL" if (rec.yield_pct < lower_bound - 10 or rec.yield_pct > upper_bound + 10) else "MEDIUM"
                    flags.append(self.create_flag(
                        type="YIELD_ANOMALY",
                        entity_id=rec.processor_id,
                        entity_type="PROCESSOR",
                        severity=severity,
                        detail=f"Batch {rec.batch_id}: Yield {rec.yield_pct}% is anomalous for {process_key} (Expected approx {min_y}%-{max_y}%)",
                        recommended_action="Conduct physical audit of processing batch records and byproduct measurements."
                    ))
        return flags
