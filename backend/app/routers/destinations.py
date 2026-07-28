import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import clean_query, get_db_session
from app.schemas.destination import (
    DestinationListResponse,
    DestinationResponse,
    DestinationSummary,
)
from app.schemas.error import ErrorDetail, ErrorResponse, FieldError
from app.services.destination_service import DestinationService

router = APIRouter(prefix="/api/v1", tags=["destinations"])

ALLOWED_SORT_VALUES = {"rating", "name"}


@router.get("/destinations", response_model=DestinationListResponse)
async def list_destinations(
    page: int = Query(default=1, ge=1, description="Page number (1-indexed)"),
    limit: int = Query(default=20, ge=1, le=20, description="Items per page (max 20)"),
    city: str | None = Query(default=None, description="Filter by city name"),
    category: str | None = Query(default=None, description="Filter by category"),
    search: str | None = Query(default=None, description="Text search on destination name"),
    sort: str | None = Query(default=None, description="Sort field: rating (descending) or name (ascending)"),
    db: AsyncSession = Depends(get_db_session),
) -> DestinationListResponse:
    # BUG-001: Convert empty strings to None before validation
    city = clean_query(city)
    category = clean_query(category)
    search = clean_query(search)
    sort = clean_query(sort)

    service = DestinationService(db)

    if city is not None:
        error = service.validate_city(city)
        if error:
            raise HTTPException(
                status_code=400,
                detail=ErrorResponse(
                    error=ErrorDetail(
                        code="INVALID_PARAMETER",
                        message=error,
                        details=[FieldError(field="city", message="Invalid enum value")],
                    )
                ).model_dump(),
            )

    if category is not None:
        error = service.validate_category(category)
        if error:
            raise HTTPException(
                status_code=400,
                detail=ErrorResponse(
                    error=ErrorDetail(
                        code="INVALID_PARAMETER",
                        message=error,
                        details=[FieldError(field="category", message="Invalid enum value")],
                    )
                ).model_dump(),
            )

    # M3: Validate sort parameter against allowed values
    if sort is not None and sort not in ALLOWED_SORT_VALUES:
        raise HTTPException(
            status_code=400,
            detail=ErrorResponse(
                error=ErrorDetail(
                    code="INVALID_PARAMETER",
                    message=f"Invalid sort value: '{sort}'. Must be one of: {', '.join(sorted(ALLOWED_SORT_VALUES))}",
                    details=[FieldError(field="sort", message="Invalid sort value")],
                )
            ).model_dump(),
        )

    return await service.list_destinations(
        page=page, limit=limit, city=city, category=category, search=search, sort=sort
    )


@router.get("/destinations/{destination_id}", response_model=DestinationResponse)
async def get_destination(
    destination_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
) -> DestinationResponse:
    service = DestinationService(db)
    destination = await service.get_destination(destination_id)

    if destination is None:
        raise HTTPException(
            status_code=404,
            detail=ErrorResponse(
                error=ErrorDetail(
                    code="DESTINATION_NOT_FOUND",
                    message=f"Destination with id '{destination_id}' not found",
                    details=[],
                )
            ).model_dump(),
        )

    return DestinationResponse.model_validate(destination)