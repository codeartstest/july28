import asyncio
from collections.abc import AsyncGenerator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from app.database import Base
from app.dependencies import get_db_session
from app.main import app
from app.models.destination import Destination
from app.seed.seed_data import DESTINATIONS_SEED

# Use in-memory SQLite with StaticPool so the DB persists across sessions
test_engine = create_async_engine(
    "sqlite+aiosqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
    echo=False,
    future=True,
)
test_session_factory = async_sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(scope="session")
async def setup_database():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await test_engine.dispose()


@pytest_asyncio.fixture
async def db_session(setup_database) -> AsyncGenerator[AsyncSession, None]:
    async with test_session_factory() as session:
        yield session
        await session.rollback()


@pytest_asyncio.fixture
async def seeded_db_session(setup_database) -> AsyncGenerator[AsyncSession, None]:
    """DB session with seed data."""
    async with test_session_factory() as session:
        # Clear existing data
        await session.execute(Destination.__table__.delete())
        await session.commit()

        for dest_data in DESTINATIONS_SEED:
            destination = Destination(**dest_data)
            session.add(destination)
        await session.commit()
        yield session
        await session.rollback()


@pytest_asyncio.fixture
async def client(setup_database) -> AsyncGenerator[AsyncClient, None]:
    """Test client with empty database."""
    # Clear data first
    async with test_session_factory() as session:
        await session.execute(Destination.__table__.delete())
        await session.commit()

    async def override_get_db_session():
        async with test_session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    app.dependency_overrides[get_db_session] = override_get_db_session
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def seeded_client(setup_database) -> AsyncGenerator[AsyncClient, None]:
    """Test client with seeded database."""
    # Seed data first
    async with test_session_factory() as session:
        await session.execute(Destination.__table__.delete())
        await session.commit()
        for dest_data in DESTINATIONS_SEED:
            destination = Destination(**dest_data)
            session.add(destination)
        await session.commit()

    async def override_get_db_session():
        async with test_session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    app.dependency_overrides[get_db_session] = override_get_db_session
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
