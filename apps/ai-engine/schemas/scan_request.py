from pydantic import BaseModel, Field
from typing import Literal

class ScanRequest(BaseModel):
    scan_type: Literal["FULL", "TRADER", "FARMER", "TRANSPORT", "PROCESSING"] = Field(
        default="FULL", 
        description="The scope of the anomaly scan to run."
    )
