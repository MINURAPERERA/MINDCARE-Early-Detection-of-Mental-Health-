from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
import motor.motor_asyncio

from core.database import get_db
from core.dependencies import get_current_user
from models.survey import SurveySubmission, SurveyResult

router = APIRouter()

_SCORE_TO_RISK: dict[str, tuple[int, int]] = {
    "Low":      (0, 4),
    "Moderate": (5, 9),
    "High":     (10, 15),
}

_ACTIONS = {
    "Low": (
        "You're doing well! Keep up the healthy habits - try a short "
        "mindfulness session in the Focus tab to maintain your balance. 🌱"
    ),
    "Moderate": (
        "It looks like you've had some tough days. Journaling in the Venting "
        "Vault can help you process things. Consider a Voice Check-in too. 💜"
    ),
    "High": (
        "You might be carrying quite a lot right now. Please open the SOS "
        "tab - there are breathing tools and crisis lines ready for you. 💙"
    ),
}


def _score_submission(body: SurveySubmission) -> tuple[int, str]:
    total = body.q1_sleep + body.q2_anxiety + body.q3_mood + body.q4_energy + body.q5_focus
    for risk, (lo, hi) in _SCORE_TO_RISK.items():
        if lo <= total <= hi:
            return total, risk
    return total, "High"  


@router.post(
    "/survey",
    response_model=SurveyResult,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a self-reported mental wellness survey",
)
async def submit_survey(
    body: SurveySubmission,
    current_user: dict = Depends(get_current_user),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> SurveyResult:
    total_score, risk_level = _score_submission(body)
    assessed_at = datetime.now(timezone.utc)

    doc = {
        "user_id":       str(current_user["_id"]),
        "answers":       body.model_dump(),
        "total_score":   total_score,
        "risk_level":    risk_level,
        "suggested_action": _ACTIONS[risk_level],
        "assessed_at":   assessed_at,
    }
    await db["surveys"].insert_one(doc)

    return SurveyResult(
        total_score=total_score,
        risk_level=risk_level,
        suggested_action=_ACTIONS[risk_level],
        saved_to_history=True,
        assessed_at=assessed_at.isoformat(),
    )
