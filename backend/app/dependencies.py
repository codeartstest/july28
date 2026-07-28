from collections.abc import AsyncGenerator
from typing import Annotated

from fastapi import Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


def _empty_to_none(value: str | None) -> str | None:
    """Convert empty strings to None so FastAPI treats them as absent."""
    if value is None or value.strip() == "":
        return None
    return value.strip()


# Custom query parameter types that convert empty strings to None
EmptyStrNone = Annotated[
    str | None,
    Query(default=None, description="Filter parameter (empty string treated as absent)"),
]


def clean_query(value: str | None) -> str | None:
    """Dependency helper: strip whitespace and convert empty strings to None."""
    return _empty_to_none(value)