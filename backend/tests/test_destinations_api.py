import pytest
import pytest_asyncio


class TestHealthEndpoint:
    @pytest.mark.asyncio
    async def test_health_check(self, client):
        response = await client.get("/api/v1/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["version"] == "1.0.0"


class TestListDestinations:
    @pytest.mark.asyncio
    async def test_list_destinations_empty(self, client):
        response = await client.get("/api/v1/destinations")
        assert response.status_code == 200
        data = response.json()
        assert data["destinations"] == []
        assert data["total"] == 0
        assert data["page"] == 1
        assert data["limit"] == 20

    @pytest.mark.asyncio
    async def test_list_destinations_seeded(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 8
        assert len(data["destinations"]) == 8

    @pytest.mark.asyncio
    async def test_pagination(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?page=1&limit=3")
        assert response.status_code == 200
        data = response.json()
        assert len(data["destinations"]) == 3
        assert data["total"] == 8
        assert data["page"] == 1
        assert data["limit"] == 3

    @pytest.mark.asyncio
    async def test_pagination_page_2(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?page=2&limit=3")
        assert response.status_code == 200
        data = response.json()
        assert len(data["destinations"]) == 3

    @pytest.mark.asyncio
    async def test_filter_by_city(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=Istanbul")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 2
        for dest in data["destinations"]:
            assert dest["city"] == "Istanbul"

    @pytest.mark.asyncio
    async def test_filter_by_category(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?category=Historical")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 4
        for dest in data["destinations"]:
            assert dest["category"] == "Historical"

    @pytest.mark.asyncio
    async def test_search_by_name(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?search=Hagia")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["destinations"][0]["name"] == "Hagia Sophia"

    @pytest.mark.asyncio
    async def test_sort_by_rating(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?sort=rating")
        assert response.status_code == 200
        data = response.json()
        ratings = [d["rating"] for d in data["destinations"]]
        assert ratings == sorted(ratings, reverse=True)

    @pytest.mark.asyncio
    async def test_invalid_city_returns_400(self, client):
        response = await client.get("/api/v1/destinations?city=InvalidCity")
        assert response.status_code == 400
        data = response.json()
        assert data["error"]["code"] == "INVALID_PARAMETER"
        assert "city" in data["error"]["message"].lower() or "InvalidCity" in data["error"]["message"]

    @pytest.mark.asyncio
    async def test_invalid_category_returns_400(self, client):
        response = await client.get("/api/v1/destinations?category=InvalidCategory")
        assert response.status_code == 400
        data = response.json()
        assert data["error"]["code"] == "INVALID_PARAMETER"

    @pytest.mark.asyncio
    async def test_filter_city_and_category(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=Istanbul&category=Historical")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["destinations"][0]["name"] == "Hagia Sophia"

    @pytest.mark.asyncio
    async def test_empty_filter_result(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=Marmaris")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert data["destinations"] == []


class TestGetDestinationDetail:
    @pytest.mark.asyncio
    async def test_get_destination_detail(self, seeded_client):
        # First get a list to find a valid ID
        list_response = await seeded_client.get("/api/v1/destinations")
        destinations = list_response.json()["destinations"]
        dest_id = destinations[0]["id"]

        response = await seeded_client.get(f"/api/v1/destinations/{dest_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == dest_id
        assert "name" in data
        assert "description" in data
        assert "created_at" in data
        assert "updated_at" in data

    @pytest.mark.asyncio
    async def test_get_destination_not_found(self, seeded_client):
        fake_id = "00000000-0000-0000-0000-000000000000"
        response = await seeded_client.get(f"/api/v1/destinations/{fake_id}")
        assert response.status_code == 404
        data = response.json()
        assert data["error"]["code"] == "DESTINATION_NOT_FOUND"

    @pytest.mark.asyncio
    async def test_get_destination_invalid_uuid(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations/not-a-uuid")
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_destination_detail_has_all_fields(self, seeded_client):
        list_response = await seeded_client.get("/api/v1/destinations")
        dest_id = list_response.json()["destinations"][0]["id"]

        response = await seeded_client.get(f"/api/v1/destinations/{dest_id}")
        assert response.status_code == 200
        data = response.json()
        required_fields = [
            "id", "name", "city", "category", "description",
            "short_description", "rating", "images", "latitude",
            "longitude", "created_at", "updated_at",
        ]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"