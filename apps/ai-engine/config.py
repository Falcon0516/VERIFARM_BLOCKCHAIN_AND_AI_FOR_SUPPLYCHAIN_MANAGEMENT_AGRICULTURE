import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # Default to local dockerized PostgreSQL format
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://verifarm:verifarm@localhost:5432/verifarm")
    
    # Node.js backend URL to trigger websocket notifications
    BACKEND_API_URL: str = os.getenv("BACKEND_API_URL", "http://localhost:4000")
    
    # Internal protection API Key
    AI_ENGINE_API_KEY: str = os.getenv("AI_ENGINE_API_KEY", "dev-ai-key-12345")
    
    # Isolation Forest specific Configs
    CONTAMINATION_RATE: float = float(os.getenv("CONTAMINATION_RATE", "0.05"))
    IFOREST_RANDOM_STATE: int = int(os.getenv("IFOREST_RANDOM_STATE", "42"))

settings = Settings()
