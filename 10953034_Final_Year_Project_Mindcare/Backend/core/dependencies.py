"""
FastAPI dependency: extract and validate the current user from the
Authorization: Bearer <token> header on any protected route.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from bson import ObjectId

from core.security import decode_access_token
from core.database import get_db
import motor.motor_asyncio

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: motor.motor_asyncio.AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    """
    Dependency that returns the full user document from MongoDB
    if the JWT is valid. Raises 401 otherwise.
    """
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_access_token(token)
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exc
    except JWTError:
        raise credentials_exc

    user = await db["users"].find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise credentials_exc

    return user
