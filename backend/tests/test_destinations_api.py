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
        data = response.json()
        # M2: Custom 422 envelope format
        assert "error" in data
        assert data["error"]["code"] == "VALIDATION_ERROR"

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


# ── BUG-001: Empty string filter params ───────────────────────────────────────
class TestEmptyStringFilters:
    @pytest.mark.asyncio
    async def test_empty_city_treated_as_absent(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=")
        assert response.status_code == 200
        data = response.json()
        # Should return all destinations (no filter applied)
        assert data["total"] == 8

    @pytest.mark.asyncio
    async def test_empty_category_treated_as_absent(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?category=")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 8

    @pytest.mark.asyncio
    async def test_empty_search_treated_as_absent(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?search=")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 8

    @pytest.mark.asyncio
    async def test_empty_sort_treated_as_absent(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?sort=")
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_all_empty_params(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=&category=&search=&sort=&page=1")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 8

    @pytest.mark.asyncio
    async def test_whitespace_only_treated_as_absent(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?city=   ")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 8


# ── M3: Sort param validation ─────────────────────────────────────────────────
class TestSortValidation:
    @pytest.mark.asyncio
    async def test_sort_by_name(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?sort=name")
        assert response.status_code == 200
        data = response.json()
        names = [d["name"] for d in data["destinations"]]
        assert names == sorted(names)

    @pytest.mark.asyncio
    async def test_invalid_sort_returns_400(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?sort=invalid_field")
        assert response.status_code == 400
        data = response.json()
        assert data["error"]["code"] == "INVALID_PARAMETER"
        assert "sort" in data["error"]["message"].lower() or "invalid_field" in data["error"]["message"]

    @pytest.mark.asyncio
    async def test_sort_price_returns_400(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations?sort=price")
        assert response.status_code == 400


# ── M1: Security headers ─────────────────────────────────────────────────────
class TestSecurityHeaders:
    @pytest.mark.asyncio
    async def test_x_content_type_options(self, client):
        response = await client.get("/api/v1/health")
        assert response.headers.get("x-content-type-options") == "nosniff"

    @pytest.mark.asyncio
    async def test_x_frame_options(self, client):
        response = await client.get("/api/v1/health")
        assert response.headers.get("x-frame-options") == "DENY"

    @pytest.mark.asyncio
    async def test_x_xss_protection(self, client):
        response = await client.get("/api/v1/health")
        assert response.headers.get("x-xss-protection") == "1; mode=block"

    @pytest.mark.asyncio
    async def test_strict_transport_security(self, client):
        response = await client.get("/api/v1/health")
        hsts = response.headers.get("strict-transport-security")
        assert hsts is not None
        assert "max-age=" in hsts

    @pytest.mark.asyncio
    async def test_referrer_policy(self, client):
        response = await client.get("/api/v1/health")
        assert response.headers.get("referrer-policy") == "strict-origin-when-cross-origin"

    @pytest.mark.asyncio
    async def test_content_security_policy(self, client):
        response = await client.get("/api/v1/health")
        assert response.headers.get("content-security-policy") is not None


# ── M2: Custom 422 error format ──────────────────────────────────────────────
class TestValidation422Format:
    @pytest.mark.asyncio
    async def test_422_has_error_envelope(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations/not-a-uuid")
        assert response.status_code == 422
        data = response.json()
        assert "error" in data
        assert data["error"]["code"] == "VALIDATION_ERROR"
        assert "message" in data["error"]
        assert "details" in data["error"]

    @pytest.mark.asyncio
    async def test_422_field_errors_in_details(self, seeded_client):
        response = await seeded_client.get("/api/v1/destinations/not-a-uuid")
        assert response.status_code == 422
        data = response.json()
        assert len(data["error"]["details"]) > 0
        detail = data["error"]["details"][0]
        assert "field" in detail
        assert "message" in detail