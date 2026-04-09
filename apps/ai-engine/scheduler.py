from apscheduler.schedulers.background import BackgroundScheduler
import logging
from database import SessionLocal
from services.scan_service import scan_service
from detectors import GhostFarmerDetector, MSPPatternDetector, QuantitySpikeDetector, CommissionSuppressionDetector, RouteDeviationDetector, YieldAnomalyDetector

logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler()

def run_full_anomaly_scan():
    """
    Runs all detectors except GhostFarmer on a 30m cycle
    """
    logger.info("Starting scheduled full anomaly scan")
    db = SessionLocal()
    try:
        # Exclude GhostFarmer for the 30m fast cycle as requested
        fast_detectors = [
            MSPPatternDetector(),
            QuantitySpikeDetector(),
            CommissionSuppressionDetector(),
            RouteDeviationDetector(),
            YieldAnomalyDetector()
        ]
        scan_service.run_scan(db, specific_detectors=fast_detectors)
    except Exception as e:
        logger.error(f"Scheduled scan failed: {e}")
    finally:
        db.close()

def run_ghost_farmer_check():
    """
    Runs only GhostFarmer on a 6h cycle (expensive)
    """
    logger.info("Starting scheduled ghost farmer check")
    db = SessionLocal()
    try:
        scan_service.run_scan(db, specific_detectors=[GhostFarmerDetector()])
    except Exception as e:
        logger.error(f"Scheduled ghost farmer check failed: {e}")
    finally:
        db.close()

# Full scan every 30 minutes
scheduler.add_job(
    func=run_full_anomaly_scan,
    trigger='interval',
    minutes=30,
    id='full_anomaly_scan',
    max_instances=1
)

# Ghost farmer check every 6 hours
scheduler.add_job(
    func=run_ghost_farmer_check,
    trigger='interval',
    hours=6,
    id='ghost_farmer_check'
)

def start_scheduler():
    if not scheduler.running:
        scheduler.start()
        logger.info("APScheduler started")

def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        logger.info("APScheduler stopped")
