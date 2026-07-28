import pytest
import pytest_asyncio

from app.schemas.destination import (
    DestinationBase,
    DestinationListResponse,
    DestinationResponse,
    DestinationSummary,
)
from app.schemas.enums import CategoryEnum, CityEnum
from app.schemas.error import ErrorDetail, ErrorResponse, FieldError


class TestCityEnum:
    def test_valid_cities(self):
        expected = {"Istanbul", "Cappadocia", "Antalya", "Izmir", "Bodrum", "Ankara", "Trabzon", "Marmaris"}
        actual = {c.value for c in CityEnum}
        assert actual == expected

    def test_invalid_city_raises(self):
        with pytest.raises(ValueError):
            CityEnum("InvalidCity")


class TestCategoryEnum:
    def test_valid_categories(self):
        expected = {"Historical", "Natural", "Cultural", "Beach", "Adventure"}
        actual = {c.value for c in CategoryEnum}
        assert actual == expected

    def test_invalid_category_raises(self):
        with pytest.raises(ValueError):
            CategoryEnum("InvalidCategory")


class TestDestinationBase:
    def test_valid_destination(self):
        dest = DestinationBase(
            name="Hagia Sophia",
            city=CityEnum.Istanbul,
            category=CategoryEnum.Historical,
            description="A" * 50,
            short_description="B" * 20,
            rating=4.8,
            images=["https://cdn.example.com/img.jpg"],
            latitude=41.0,
            longitude=29.0,
        )
        assert dest.name == "Hagia Sophia"

    def test_name_too_short(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="A",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=4.0,
                images=["https://cdn.example.com/img.jpg"],
            )

    def test_name_too_long(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="A" * 101,
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=4.0,
                images=["https://cdn.example.com/img.jpg"],
            )

    def test_rating_below_min(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="Test",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=0.5,
                images=["https://cdn.example.com/img.jpg"],
            )

    def test_rating_above_max(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="Test",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=5.5,
                images=["https://cdn.example.com/img.jpg"],
            )

    def test_empty_images(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="Test",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=4.0,
                images=[],
            )

    def test_latitude_out_of_range(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="Test",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=4.0,
                images=["https://cdn.example.com/img.jpg"],
                latitude=100.0,
            )

    def test_longitude_out_of_range(self):
        with pytest.raises(ValueError):
            DestinationBase(
                name="Test",
                city=CityEnum.Istanbul,
                category=CategoryEnum.Historical,
                description="A" * 50,
                short_description="B" * 20,
                rating=4.0,
                images=["https://cdn.example.com/img.jpg"],
                longitude=200.0,
            )

    def test_optional_coords_default_none(self):
        dest = DestinationBase(
            name="Test",
            city=CityEnum.Istanbul,
            category=CategoryEnum.Historical,
            description="A" * 50,
            short_description="B" * 20,
            rating=4.0,
            images=["https://cdn.example.com/img.jpg"],
        )
        assert dest.latitude is None
        assert dest.longitude is None


class TestDestinationSummary:
    def test_valid_summary(self):
        import uuid

        summary = DestinationSummary(
            id=uuid.uuid4(),
            name="Hagia Sophia",
            city=CityEnum.Istanbul,
            category=CategoryEnum.Historical,
            short_description="Iconic cathedral",
            rating=4.8,
            images=["https://cdn.example.com/img.jpg"],
        )
        assert summary.name == "Hagia Sophia"


class TestDestinationListResponse:
    def test_valid_list_response(self):
        import uuid

        summary = DestinationSummary(
            id=uuid.uuid4(),
            name="Hagia Sophia",
            city=CityEnum.Istanbul,
            category=CategoryEnum.Historical,
            short_description="Iconic cathedral",
            rating=4.8,
            images=["https://cdn.example.com/img.jpg"],
        )
        resp = DestinationListResponse(
            destinations=[summary],
            total=1,
            page=1,
            limit=20,
        )
        assert resp.total == 1
        assert len(resp.destinations) == 1


class TestErrorResponse:
    def test_error_response(self):
        err = ErrorResponse(
            error=ErrorDetail(
                code="DESTINATION_NOT_FOUND",
                message="Not found",
                details=[],
            )
        )
        assert err.error.code == "DESTINATION_NOT_FOUND"

    def test_error_with_field_details(self):
        err = ErrorResponse(
            error=ErrorDetail(
                code="INVALID_PARAMETER",
                message="Invalid city",
                details=[FieldError(field="city", message="Invalid enum value")],
            )
        )
        assert len(err.error.details) == 1
        assert err.error.details[0].field == "city"