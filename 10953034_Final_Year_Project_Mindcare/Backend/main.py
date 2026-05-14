from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from core.database import connect_db, close_db
from services.ml_service import ml_service
from routers import auth, assessments, checkins, user, surveys


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    ml_service.load_models()
    yield  
    await close_db()


app = FastAPI(
    title="MindCare Voice API",
    version="1.0.0",
    description="Backend for the MindCare Voice mental wellness PWA.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,        prefix="/api/auth",        tags=["Auth"])
app.include_router(assessments.router, prefix="/api/assessments", tags=["Assessments"])
app.include_router(surveys.router,     prefix="/api/assessments", tags=["Assessments"])
app.include_router(checkins.router,    prefix="/api/checkins",    tags=["Check-ins"])
app.include_router(user.router,        prefix="/api/user",        tags=["User"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "ml_loaded": ml_service.is_ready()}
