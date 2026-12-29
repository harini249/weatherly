from fastapi import APIRouter, HTTPException, Query

from app.schemas import (
    CitySearchResponse,
    CompleteWeatherResponse,
    WeatherForecastResponse,
)
from app.services.open_meteo import (
    OpenMeteoError,
    get_complete_weather,
    get_forecast,
    search_cities,
)

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/search", response_model=CitySearchResponse)
async def search_city(
    city: str = Query(..., min_length=1, max_length=100, description="City name to search"),
    count: int = Query(default=10, ge=1, le=20, description="Maximum number of matching cities"),
) -> CitySearchResponse:
    trimmed = city.strip()
    if not trimmed:
        raise HTTPException(status_code=422, detail="City name cannot be blank.")
    try:
        return await search_cities(city=trimmed, count=count)
    except OpenMeteoError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get("/forecast", response_model=WeatherForecastResponse)
async def weather_forecast(
    latitude: float = Query(..., ge=-90, le=90, description="Latitude in decimal degrees"),
    longitude: float = Query(..., ge=-180, le=180, description="Longitude in decimal degrees"),
) -> WeatherForecastResponse:
    try:
        return await get_forecast(latitude=latitude, longitude=longitude)
    except OpenMeteoError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get("/complete", response_model=CompleteWeatherResponse)
async def weather_complete(
    latitude: float = Query(..., ge=-90, le=90, description="Latitude in decimal degrees"),
    longitude: float = Query(..., ge=-180, le=180, description="Longitude in decimal degrees"),
) -> CompleteWeatherResponse:
    try:
        return await get_complete_weather(latitude=latitude, longitude=longitude)
    except OpenMeteoError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
