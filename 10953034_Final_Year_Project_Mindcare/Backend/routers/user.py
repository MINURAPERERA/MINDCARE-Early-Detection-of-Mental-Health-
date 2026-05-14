from fastapi import APIRouter, Depends, Query
import motor.motor_asyncio

from core.database import get_db
from core.dependencies import get_current_user

router = APIRouter()


@router.get(
    "/history",
    summary="Retrieve the user's check-in and assessment history",
)
async def get_history(
    limit: int = Query(default=50, ge=1, le=200, description="Max records per type"),
    current_user: dict = Depends(get_current_user),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    user_id = str(current_user["_id"])

    checkin_cursor = (
        db["checkins"]
        .find({"user_id": user_id}, {"_id": 1, "emoji": 1, "label": 1, "timestamp": 1})
        .sort("timestamp", -1)
        .limit(limit)
    )
    checkins = []
    async for doc in checkin_cursor:
        checkins.append({
            "id": str(doc["_id"]),
            "emoji": doc["emoji"],
            "label": doc["label"],
            "timestamp": doc["timestamp"].isoformat(),
        })

    assessment_cursor = (
        db["assessments"]
        .find(
            {"user_id": user_id},
            {"_id": 1, "emotion": 1, "risk_level": 1, "suggested_action": 1, "assessed_at": 1},
        )
        .sort("assessed_at", -1)
        .limit(limit)
    )
    assessments = []
    async for doc in assessment_cursor:
        assessments.append({
            "id": str(doc["_id"]),
            "emotion": doc["emotion"],
            "risk_level": doc["risk_level"],
            "suggested_action": doc["suggested_action"],
            "assessed_at": doc["assessed_at"].isoformat(),
        })

    return {
        "user_id": user_id,
        "checkins": checkins,
        "assessments": assessments,
    }

@router.get(
    "/profile",
    summary="Get authenticated user's profile and latest assessment results",
)
async def get_profile(
    current_user: dict = Depends(get_current_user),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    user_id = str(current_user["_id"])

    latest_voice = await db["assessments"].find_one(
        {"user_id": user_id},
        sort=[("assessed_at", -1)],
    )
    latest_survey = await db["surveys"].find_one(
        {"user_id": user_id},
        sort=[("assessed_at", -1)],
    )

    return {
        "id": user_id,
        "name": current_user.get("name", ""),
        "email": current_user.get("email", ""),
        "latest_voice": {
            "emotion":          latest_voice["emotion"],
            "risk_level":       latest_voice["risk_level"],
            "suggested_action": latest_voice["suggested_action"],
            "assessed_at":      latest_voice["assessed_at"].isoformat(),
        } if latest_voice else None,
        "latest_survey": {
            "total_score":      latest_survey["total_score"],
            "risk_level":       latest_survey["risk_level"],
            "suggested_action": latest_survey["suggested_action"],
            "assessed_at":      latest_survey["assessed_at"].isoformat(),
        } if latest_survey else None,
    }
