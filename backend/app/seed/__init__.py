import structlog
from sqlalchemy import select

from app.models.destination import Destination


async def seed_database(db_session_factory) -> None:
    """Seed the database with sample destinations if it's empty."""
    from app.seed.seed_data import DESTINATIONS_SEED

    async with db_session_factory() as session:
        result = await session.execute(select(Destination).limit(1))
        existing = result.scalar_one_or_none()

        if existing is not None:
            logger = structlog.get_logger()
            logger.info("Database already seeded, skipping")
            return

        for dest_data in DESTINATIONS_SEED:
            destination = Destination(**dest_data)
            session.add(destination)

        await session.commit()

    logger = structlog.get_logger()
    logger.info("Database seeded with sample destinations", count=len(DESTINATIONS_SEED))
