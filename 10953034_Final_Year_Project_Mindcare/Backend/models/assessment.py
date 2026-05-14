from datetime import datetime
from pydantic import BaseModel


class AssessmentResult(BaseModel):
    emotion: str
    risk_level: str
    suggested_action: str
    saved_to_history: bool
    assessed_at: datetime
