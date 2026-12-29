from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import open_meteo

client = TestClient(app)

SAMPLE_GEOCODE_RESPONSE = {
    "results": [
        {
            "id": 1264527,
            "name": "Chennai",
            "country": "India",
            "country_code": "IN",
            "admin1": "Tamil Nadu",
            "latitude": 13.08784,
            "longitude": 80.27847,
            "timezone": "Asia/Kolkata",
        },
        {
            "id": 9999999,
            "name": "Chennai District",
            "country": "India",
            "country_code": "IN",
            "admin1": "Tamil Nadu",
            "latitude": 13.08,
            "longitude": 80.27,
            "timezone": "Asia/Kolkata",
        },
    ]
}

SAMPLE_FORECAST_RESPONSE = {
    "latitude": 13.0827,
    "longitude": 80.2707,
    "timezone": "Asia/Kolkata",
    "current": {
        "time": "2026-12-29T11:00",
        "temperature_2m": 29.4,
        "relative_humidity_2m": 72,
        "apparent_temperature": 32.1,
        "precipitation": 0.0,
        "weather_code": 2,
        "wind_speed_10m": 14.2,
        "wind_direction_10m": 45,
    },
    "hourly": {
        "time": ["2026-12-29T11:00", "2026-12-29T12:00"],
        "temperature_2m": [29.4, 30.1],
        "weather_code": [2, 1],
    },
    "daily": {
        "time": ["2026-12-29"],
        "weather_code": [2],
        "temperature_2m_max": [31.0],
        "temperature_2m_min": [24.0],
        "sunrise": ["2026-12-29T06:28"],
        "sunset": ["2026-12-29T17:51"],
    },
}


@pytest.fixture(autouse=True)
def _reset_cache() -> None:
    open_meteo.clear_caches()


def test_search_city_returns_results(monkeypatch: pytest.MonkeyPatch) -> None:
    mock_fetch = AsyncMock(return_value=SAMPLE_GEOCODE_RESPONSE)
    monkeypatch.setattr(open_meteo, "_fetch_json", mock_fetch)

    response = client.get("/api/weather/search", params={"city": "Chennai"})
    assert response.status_code == 200
    data = response.json()
    assert data["query"] == "Chennai"
    assert data["count"] == 2
    assert data["results"][0]["country"] == "India"
    assert data["attribution"] == "Weather data by Open-Meteo.com"

    # Second call should hit cache and not call upstream again.
    second = client.get("/api/weather/search", params={"city": "chennai"})
    assert second.status_code == 200
    assert mock_fetch.await_count == 1


def test_search_city_blank_rejected() -> None:
    response = client.get("/api/weather/search", params={"city": "   "})
    assert response.status_code == 422


def test_search_city_no_matches(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(open_meteo, "_fetch_json", AsyncMock(return_value={}))
    response = client.get("/api/weather/search", params={"city": "NoSuchCityXYZ"})
    assert response.status_code == 200
    assert response.json()["count"] == 0
    assert response.json()["results"] == []


def test_forecast_and_complete_endpoints(monkeypatch: pytest.MonkeyPatch) -> None:
    mock_fetch = AsyncMock(return_value=SAMPLE_FORECAST_RESPONSE)
    monkeypatch.setattr(open_meteo, "_fetch_json", mock_fetch)

    forecast_resp = client.get(
        "/api/weather/forecast",
        params={"latitude": 13.0827, "longitude": 80.2707},
    )
    assert forecast_resp.status_code == 200
    forecast = forecast_resp.json()
    assert forecast["current"]["condition"] == "Partly cloudy"
    assert forecast["current"]["wind_direction_label"] == "NE"
    assert len(forecast["daily"]) == 1

    complete_resp = client.get(
        "/api/weather/complete",
        params={"latitude": 13.0827, "longitude": 80.2707},
    )
    assert complete_resp.status_code == 200
    complete = complete_resp.json()
    assert complete["sunrise"] == "2026-12-29T06:28"
    assert complete["sunset"] == "2026-12-29T17:51"
    # Complete should reuse the cached forecast call.
    assert mock_fetch.await_count == 1


def test_forecast_invalid_coordinates() -> None:
    response = client.get(
        "/api/weather/forecast",
        params={"latitude": 999, "longitude": 80.2707},
    )
    assert response.status_code == 422


def test_upstream_timeout_returns_504(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        open_meteo,
        "_fetch_json",
        AsyncMock(side_effect=open_meteo.OpenMeteoError("Timed out", status_code=504)),
    )
    response = client.get("/api/weather/search", params={"city": "London"})
    assert response.status_code == 504
