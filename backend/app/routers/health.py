from fastapi import APIRouter

from app.config import settings

router = APIRouter(prefix="/api/v1", tags=["health"])


@router.get("/health")
async def health_check() -> dict:
    return {"status": "healthy", "version": settings.APP_VERSION}