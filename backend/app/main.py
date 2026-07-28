from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import Base, async_session_factory, engine
from app.logging_conf import configure_logging
from app.routers import destinations, health


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan: startup and shutdown events."""
    configure_logging()

    # Create all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed database if configured
    if settings.SEED_DB_ON_START:
        from app.seed import seed_database

        await seed_database(async_session_factory)

    yield

    # Shutdown: dispose engine
    await engine.dispose()


app = FastAPI(
    title="Turkey Tourism API",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)


@app.exception_handler(HTTPException)
async def custom_http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Return error responses in the standard envelope format.

    If the detail is already in our ErrorResponse format (has 'error' key),
    return it directly. Otherwise, wrap it.
    """
    detail = exc.detail
    if isinstance(detail, dict) and "error" in detail:
        return JSONResponse(status_code=exc.status_code, content=detail)
    return JSONResponse(status_code=exc.status_code, content={"detail": detail})


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_methods=["GET"],
    allow_headers=["Content-Type", "Accept"],
    allow_credentials=False,
    max_age=600,
)

# Include routers
app.include_router(destinations.router)
app.include_router(health.router)