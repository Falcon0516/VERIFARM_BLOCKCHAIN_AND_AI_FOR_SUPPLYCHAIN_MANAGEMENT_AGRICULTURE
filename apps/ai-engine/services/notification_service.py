import requests
import logging
from config import settings

logger = logging.getLogger(__name__)

class NotificationService:
    def notify_backend(self, flags: list[dict]):
        """
        Notify Node.js backend via HTTP for WebSocket push
        """
        if not flags:
            return

        url = f"{settings.BACKEND_API_URL}/api/v1/gov/anomaly-notify"
        headers = {
            "X-AI-ENGINE-KEY": settings.AI_ENGINE_API_KEY,
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.post(url, json={"flags": flags}, headers=headers, timeout=10)
            response.raise_for_status()
            logger.info(f"Successfully notified backend of {len(flags)} new flags")
        except Exception as e:
            logger.error(f"Failed to notify backend: {e}")

notification_service = NotificationService()
