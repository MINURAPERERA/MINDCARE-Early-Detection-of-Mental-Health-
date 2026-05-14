from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
import motor.motor_asyncio

from core.database import get_db
from core.dependencies import get_current_user
from models.assessment import AssessmentResult
from services.ml_service import ml_service

router = APIRouter()

_MAX_BYTES = 10 * 1024 * 1024


@router.post(
    "/voice",
    response_model=AssessmentResult,
    summary="Analyse uploaded audio and return emotion + risk level",
)
async def voice_assessment(
    file: UploadFile = File(..., description="Audio file (.wav recommended)"),
    current_user: dict = Depends(get_current_user),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> AssessmentResult:
    if not ml_service.is_ready():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML service is not available. Ensure model files are present.",
        )

    # Read bytes with size guard
    audio_bytes = await file.read(_MAX_BYTES + 1)
    if len(audio_bytes) > _MAX_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum size is {_MAX_BYTES // (1024*1024)} MB.",
        )

    # Run the ML pipeline
    try:
        result = ml_service.predict(audio_bytes)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Could not process audio: {exc}",
        )

    assessed_at = datetime.now(timezone.utc)

    # Persist to MongoDB
    doc = {
        "user_id": str(current_user["_id"]),
        "emotion": result["emotion"],
        "risk_level": result["risk_level"],
        "suggested_action": result["suggested_action"],
        "filename": file.filename,
        "assessed_at": assessed_at,
    }
    await db["assessments"].insert_one(doc)

    return AssessmentResult(
        emotion=result["emotion"],
        risk_level=result["risk_level"],
        suggested_action=result["suggested_action"],
        saved_to_history=True,
        assessed_at=assessed_at,
    )
