from datetime import datetime
from pydantic import BaseModel, Field


class DailyCheckinCreate(BaseModel):
    emoji: str = Field(..., description="The selected emoji, e.g. '😊'")
    label: str = Field(..., description="Friendly label, e.g. 'Good'")
    timestamp: datetime | None = None  # client may provide; defaults to server time


class DailyCheckinPublic(BaseModel):
    id: str
    emoji: str
    label: str
    timestamp: datetime
