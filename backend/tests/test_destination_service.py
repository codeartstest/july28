import uuid

import pytest
import pytest_asyncio
from sqlalchemy import select

from app.models.destination import Destination
from app.schemas.destination import DestinationListResponse
from app.schemas.enums import CategoryEnum, CityEnum
from app.services.destination_service import DestinationService


@pytest_asyncio.fixture
async def service_with_seed(seeded_db_session):
    return DestinationService(seeded_db_session)


class TestDestinationServiceList:
    @pytest.mark.asyncio
    async def test_list_all_destinations(self, service_with_seed):
        result = await service_with_seed.list_destinations()
        assert isinstance(result, DestinationListResponse)
        assert result.total == 8
        assert len(result.destinations) == 8
        assert result.page == 1
        assert result.limit == 20

    @pytest.mark.asyncio
    async def test_list_with_pagination(self, service_with_seed):
        result = await service_with_seed.list_destinations(page=1, limit=3)
        assert len(result.destinations) == 3
        assert result.total == 8
        assert result.page == 1
        assert result.limit == 3

    @pytest.mark.asyncio
    async def test_list_pagination_page_2(self, service_with_seed):
        result = await service_with_seed.list_destinations(page=2, limit=3)
        assert len(result.destinations) == 3
        assert result.page == 2

    @pytest.mark.asyncio
    async def test_list_pagination_last_page(self, service_with_seed):
        result = await service_with_seed.list_destinations(page=3, limit=3)
        assert len(result.destinations) == 2  # 8 total, 3+3+2

    @pytest.mark.asyncio
    async def test_filter_by_city(self, service_with_seed):
        result = await service_with_seed.list_destinations(city="Istanbul")
        assert result.total == 2
        for dest in result.destinations:
            assert dest.city == "Istanbul"

    @pytest.mark.asyncio
    async def test_filter_by_category(self, service_with_seed):
        result = await service_with_seed.list_destinations(category="Historical")
        assert result.total == 4
        for dest in result.destinations:
            assert dest.category == "Historical"

    @pytest.mark.asyncio
    async def test_filter_by_city_and_category(self, service_with_seed):
        result = await service_with_seed.list_destinations(city="Istanbul", category="Historical")
        assert result.total == 1
        assert result.destinations[0].name == "Hagia Sophia"

    @pytest.mark.asyncio
    async def test_search_by_name(self, service_with_seed):
        result = await service_with_seed.list_destinations(search="Hagia")
        assert result.total == 1
        assert result.destinations[0].name == "Hagia Sophia"

    @pytest.mark.asyncio
    async def test_search_case_insensitive(self, service_with_seed):
        result = await service_with_seed.list_destinations(search="hagia")
        assert result.total == 1

    @pytest.mark.asyncio
    async def test_search_partial_match(self, service_with_seed):
        result = await service_with_seed.list_destinations(search="Ancient")
        assert result.total == 1
        assert result.destinations[0].name == "Ephesus Ancient City"

    @pytest.mark.asyncio
    async def test_sort_by_rating(self, service_with_seed):
        result = await service_with_seed.list_destinations(sort="rating")
        ratings = [d.rating for d in result.destinations]
        assert ratings == sorted(ratings, reverse=True)

    @pytest.mark.asyncio
    async def test_empty_result(self, service_with_seed):
        result = await service_with_seed.list_destinations(city="Marmaris")
        assert result.total == 0
        assert len(result.destinations) == 0


class TestDestinationServiceGet:
    @pytest.mark.asyncio
    async def test_get_existing_destination(self, seeded_db_session):
        service = DestinationService(seeded_db_session)
        # First get a known ID
        result = await seeded_db_session.execute(
            select(Destination).where(Destination.name == "Hagia Sophia")
        )
        dest = result.scalar_one()
        found = await service.get_destination(dest.id)
        assert found is not None
        assert found.name == "Hagia Sophia"

    @pytest.mark.asyncio
    async def test_get_nonexistent_destination(self, service_with_seed):
        fake_id = uuid.uuid4()
        found = await service_with_seed.get_destination(fake_id)
        assert found is None


class TestDestinationServiceValidation:
    def test_validate_city_valid(self):
        assert DestinationService.validate_city("Istanbul") is None
        assert DestinationService.validate_city("Cappadocia") is None

    def test_validate_city_invalid(self):
        result = DestinationService.validate_city("InvalidCity")
        assert result is not None
        assert "InvalidCity" in result

    def test_validate_category_valid(self):
        assert DestinationService.validate_category("Historical") is None
        assert DestinationService.validate_category("Natural") is None

    def test_validate_category_invalid(self):
        result = DestinationService.validate_category("InvalidCategory")
        assert result is not None
        assert "InvalidCategory" in result


# ── BUG-001: clean_query helper ───────────────────────────────────────────────
class TestCleanQuery:
    def test_none_returns_none(self):
        from app.dependencies import clean_query
        assert clean_query(None) is None

    def test_empty_string_returns_none(self):
        from app.dependencies import clean_query
        assert clean_query("") is None

    def test_whitespace_returns_none(self):
        from app.dependencies import clean_query
        assert clean_query("   ") is None

    def test_stripped_value_returned(self):
        from app.dependencies import clean_query
        assert clean_query("  Istanbul  ") == "Istanbul"

    def test_normal_value_returned(self):
        from app.dependencies import clean_query
        assert clean_query("Istanbul") == "Istanbul"


# ── M8: Name index on Destination model ───────────────────────────────────────
class TestDestinationModelIndexes:
    def test_name_index_exists(self):
        table = Destination.__table__
        index_names = [idx.name for idx in table.indexes]
        assert "idx_destinations_name" in index_names