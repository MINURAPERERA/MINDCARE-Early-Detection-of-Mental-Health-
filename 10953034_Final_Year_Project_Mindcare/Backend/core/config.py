"""
Pydantic Settings — loaded from .env automatically.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # App
    APP_ENV: str = "development"
    SECRET_KEY: str = "CHANGE_ME"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # MongoDB
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "mindcare"

    # ML
    CNN_MODEL_PATH: str = "ml_models/CNN_model.keras"
    SCALER_PATH: str = "ml_models/scaler.pickle"
    ENCODER_PATH: str = "ml_models/encoder.pickle"

    # CORS
    FRONTEND_ORIGIN: str = "http://localhost:3000"


settings = Settings()
