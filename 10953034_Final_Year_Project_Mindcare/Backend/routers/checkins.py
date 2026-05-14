from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
import motor.motor_asyncio

from core.database import get_db
from core.dependencies import get_current_user
from models.checkin import DailyCheckinCreate, DailyCheckinPublic

router = APIRouter()


@router.post(
    "/daily",
    response_model=DailyCheckinPublic,
    status_code=status.HTTP_201_CREATED,
    summary="Save a daily emoji mood check-in",
)
async def create_daily_checkin(
    body: DailyCheckinCreate,
    current_user: dict = Depends(get_current_user),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> DailyCheckinPublic:
    timestamp = body.timestamp or datetime.now(timezone.utc)

    doc = {
        "user_id": str(current_user["_id"]),
        "emoji": body.emoji,
        "label": body.label,
        "timestamp": timestamp,
    }

    result = await db["checkins"].insert_one(doc)

    return DailyCheckinPublic(
        id=str(result.inserted_id),
        emoji=body.emoji,
        label=body.label,
        timestamp=timestamp,
    )
