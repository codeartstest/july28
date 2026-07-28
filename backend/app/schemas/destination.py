import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.enums import CategoryEnum, CityEnum


class DestinationBase(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    city: CityEnum
    category: CategoryEnum
    description: str = Field(min_length=10, max_length=2000)
    short_description: str = Field(min_length=10, max_length=200)
    rating: float = Field(ge=1.0, le=5.0)
    images: list[str] = Field(min_length=1)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class DestinationResponse(DestinationBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DestinationSummary(BaseModel):
    id: uuid.UUID
    name: str
    city: CityEnum
    category: CategoryEnum
    short_description: str
    rating: float
    images: list[str]

    model_config = {"from_attributes": True}


class DestinationListResponse(BaseModel):
    destinations: list[DestinationSummary]
    total: int
    page: int
    limit: int