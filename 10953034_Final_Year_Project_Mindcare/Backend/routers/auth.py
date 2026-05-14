from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import DuplicateKeyError
import motor.motor_asyncio

from core.database import get_db
from core.security import hash_password, verify_password, create_access_token
from models.user import UserRegister, UserLogin, TokenResponse, user_doc_to_public

router = APIRouter()


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
async def register(
    body: UserRegister,
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    new_user = {
        "name": body.name,
        "email": body.email.lower(),
        "hashed_password": hash_password(body.password),
        "created_at": datetime.now(timezone.utc),
    }

    try:
        result = await db["users"].insert_one(new_user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    new_user["_id"] = result.inserted_id
    token = create_access_token(
        subject=str(result.inserted_id),
        extra={"name": body.name, "email": body.email.lower(), "created_at": new_user["created_at"].isoformat()},
    )

    return TokenResponse(
        access_token=token,
        user=user_doc_to_public(new_user),
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate and receive a JWT token",
)
async def login(
    body: UserLogin,
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    user = await db["users"].find_one({"email": body.email.lower()})

    if not user or not verify_password(body.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(
        subject=str(user["_id"]),
        extra={"name": user["name"], "email": user["email"], "created_at": user.get("created_at", "").isoformat() if hasattr(user.get("created_at", ""), "isoformat") else str(user.get("created_at", ""))},
    )

    return TokenResponse(
        access_token=token,
        user=user_doc_to_public(user),
    )
