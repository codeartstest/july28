import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.destination import Destination
from app.schemas.destination import DestinationListResponse, DestinationSummary
from app.schemas.enums import CategoryEnum, CityEnum


class DestinationService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def list_destinations(
        self,
        page: int = 1,
        limit: int = 20,
        city: str | None = None,
        category: str | None = None,
        search: str | None = None,
        sort: str | None = None,
    ) -> DestinationListResponse:
        query = select(Destination)
        count_query = select(func.count()).select_from(Destination)

        if city is not None:
            query = query.where(Destination.city == city)
            count_query = count_query.where(Destination.city == city)

        if category is not None:
            query = query.where(Destination.category == category)
            count_query = count_query.where(Destination.category == category)

        if search is not None:
            search_pattern = f"%{search}%"
            query = query.where(Destination.name.ilike(search_pattern))
            count_query = count_query.where(Destination.name.ilike(search_pattern))

        if sort == "rating":
            query = query.order_by(Destination.rating.desc())
        elif sort == "name":
            query = query.order_by(Destination.name.asc())
        else:
            query = query.order_by(Destination.created_at.desc())

        offset = (page - 1) * limit
        query = query.offset(offset).limit(limit)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        result = await self.db.execute(query)
        destinations = result.scalars().all()

        summaries = [
            DestinationSummary(
                id=dest.id,
                name=dest.name,
                city=dest.city,
                category=dest.category,
                short_description=dest.short_description,
                rating=dest.rating,
                images=dest.images if isinstance(dest.images, list) else [],
            )
            for dest in destinations
        ]

        return DestinationListResponse(
            destinations=summaries,
            total=total,
            page=page,
            limit=limit,
        )

    async def get_destination(self, destination_id: uuid.UUID) -> Destination | None:
        # Convert UUID to string for comparison since SQLite stores IDs as strings
        id_str = str(destination_id)
        query = select(Destination).where(Destination.id == id_str)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    def validate_city(city: str) -> str | None:
        try:
            CityEnum(city)
            return None
        except ValueError:
            valid_cities = ", ".join(c.value for c in CityEnum)
            return f"Invalid city value: '{city}'. Must be one of: {valid_cities}"

    @staticmethod
    def validate_category(category: str) -> str | None:
        try:
            CategoryEnum(category)
            return None
        except ValueError:
            valid_categories = ", ".join(c.value for c in CategoryEnum)
            return f"Invalid category value: '{category}'. Must be one of: {valid_categories}"