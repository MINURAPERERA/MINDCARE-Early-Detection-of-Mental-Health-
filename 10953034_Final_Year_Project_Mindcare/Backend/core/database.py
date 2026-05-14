"""
Async MongoDB connection using Motor.
Provides a module-level db accessor used by all routers.
"""
import motor.motor_asyncio
from core.config import settings

# Module-level client and db — set during lifespan startup
_client: motor.motor_asyncio.AsyncIOMotorClient | None = None
db: motor.motor_asyncio.AsyncIOMotorDatabase | None = None


async def connect_db() -> None:
    global _client, db
    _client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URI)
    db = _client[settings.MONGODB_DB_NAME]

    # Create indexes on first run
    await db["users"].create_index("email", unique=True)
    await db["assessments"].create_index("user_id")
    await db["checkins"].create_index([("user_id", 1), ("timestamp", -1)])

    print(f"✅ Connected to MongoDB: {settings.MONGODB_DB_NAME}")


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        print("🔌 MongoDB connection closed.")


def get_db() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """FastAPI dependency — returns the active database instance."""
    if db is None:
        raise RuntimeError("Database not connected. Call connect_db() first.")
    return db
