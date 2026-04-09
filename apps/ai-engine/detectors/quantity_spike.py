from .base_detector import BaseDetector
from models.transaction import HarvestToken
from datetime import datetime, timedelta
from collections import defaultdict
from config import settings

class QuantitySpikeDetector(BaseDetector):
    def detect(self, db) -> list[dict]:
        from sklearn.ensemble import IsolationForest
        import numpy as np
        
        # Get last 180 days (half season roughly) of harvest data
        tokens = db.query(HarvestToken).filter(
            HarvestToken.created_at >= datetime.utcnow() - timedelta(days=180)
        ).all()
        
        # Group by crop + district
        groups = defaultdict(list)
        for t in tokens:
            if t.crop and t.district:
                groups[(t.crop, t.district)].append((t.token_id, t.farmer_id, t.declared_qty_kg))
        
        flags = []
        for (crop, district), records in groups.items():
            if len(records) < 10: 
                continue  # Need enough data context for distribution anomaly detection
                
            quantities = np.array([[r[2]] for r in records])
            
            # Using specific contamination to prevent too many false positives
            clf = IsolationForest(
                contamination=settings.CONTAMINATION_RATE, 
                random_state=settings.IFOREST_RANDOM_STATE
            )
            predictions = clf.fit_predict(quantities)
            scores = clf.score_samples(quantities)
            
            for i, (token_id, farmer_id, qty) in enumerate(records):
                if predictions[i] == -1 and scores[i] < -0.7:
                    flags.append(self.create_flag(
                        type="QUANTITY_SPIKE",
                        entity_id=farmer_id,
                        entity_type="FARMER",
                        severity="MEDIUM",
                        detail=f"Token {token_id}: declared {qty}kg is anomalous for {crop} in {district}",
                        recommended_action="Verify harvest with physical field inspection."
                    ))
        return flags
