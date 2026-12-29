import time
from typing import Any

import httpx

from app.schemas import (
    CityResult,
    CitySearchResponse,
    CompleteWeatherResponse,
    CurrentWeather,
    DailyWeatherItem,
    HourlyWeatherItem,
    WeatherForecastResponse,
)

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
REQUEST_TIMEOUT_SECONDS = 10.0

# Simple in-memory TTL cache to avoid redundant upstream API calls.
_GEOCODE_CACHE_TTL = 3600.0  # 1 hour
_FORECAST_CACHE_TTL = 300.0  # 5 minutes

_geocode_cache: dict[str, tuple[float, CitySearchResponse]] = {}
_forecast_cache: dict[str, tuple[float, WeatherForecastResponse]] = {}

WMO_WEATHER_CODES: dict[int, str] = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
}

WIND_DIRECTIONS = (
    "N", "NNE", "NE", "ENE",
    "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW",
    "W", "WNW", "NW", "NNW",
)


class OpenMeteoError(Exception):
    """Raised when an upstream Open-Meteo request fails."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def weather_code_to_text(code: int) -> str:
    return WMO_WEATHER_CODES.get(code, "Unknown")


def degrees_to_compass(degrees: int | float) -> str:
    index = round((degrees % 360) / 22.5) % 16
    return WIND_DIRECTIONS[index]


def clear_caches() -> None:
    _geocode_cache.clear()
    _forecast_cache.clear()


async def _fetch_json(url: str, params: dict[str, Any]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT_SECONDS) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
    except httpx.TimeoutException as exc:
        raise OpenMeteoError("Open-Meteo API request timed out.", status_code=504) from exc
    except httpx.HTTPStatusError as exc:
        raise OpenMeteoError(
            f"Open-Meteo API returned HTTP {exc.response.status_code}.",
            status_code=502,
        ) from exc
    except httpx.RequestError as exc:
        raise OpenMeteoError("Unable to reach Open-Meteo API.", status_code=502) from exc


async def search_cities(city: str, count: int = 10) -> CitySearchResponse:
    normalized = city.strip().lower()
    cache_key = f"{normalized}:{count}"
    now = time.monotonic()

    cached = _geocode_cache.get(cache_key)
    if cached and cached[0] > now:
        return cached[1]

    data = await _fetch_json(
        GEOCODING_URL,
        params={
            "name": city.strip(),
            "count": count,
            "language": "en",
            "format": "json",
        },
    )

    raw_results = data.get("results") or []
    results = [
        CityResult(
            id=item.get("id"),
            name=item["name"],
            country=item.get("country"),
            country_code=item.get("country_code"),
            admin1=item.get("admin1"),
            latitude=item["latitude"],
            longitude=item["longitude"],
            timezone=item.get("timezone"),
        )
        for item in raw_results
    ]

    payload = CitySearchResponse(
        query=city.strip(),
        count=len(results),
        results=results,
    )
    _geocode_cache[cache_key] = (now + _GEOCODE_CACHE_TTL, payload)
    return payload


async def get_forecast(latitude: float, longitude: float) -> WeatherForecastResponse:
    cache_key = f"{round(latitude, 4)}:{round(longitude, 4)}"
    now = time.monotonic()

    cached = _forecast_cache.get(cache_key)
    if cached and cached[0] > now:
        return cached[1]

    data = await _fetch_json(
        FORECAST_URL,
        params={
            "latitude": latitude,
            "longitude": longitude,
            "current": (
                "temperature_2m,relative_humidity_2m,apparent_temperature,"
                "precipitation,weather_code,wind_speed_10m,wind_direction_10m"
            ),
            "hourly": "temperature_2m,weather_code",
            "daily": (
                "weather_code,temperature_2m_max,temperature_2m_min,"
                "sunrise,sunset"
            ),
            "timezone": "auto",
            "forecast_days": 7,
        },
    )

    current_raw = data.get("current")
    hourly_raw = data.get("hourly")
    daily_raw = data.get("daily")
    if not current_raw or not hourly_raw or not daily_raw:
        raise OpenMeteoError("Incomplete weather data received from Open-Meteo.", status_code=502)

    current_code = int(current_raw["weather_code"])
    wind_deg = int(round(current_raw["wind_direction_10m"]))
    current = CurrentWeather(
        time=current_raw["time"],
        temperature=float(current_raw["temperature_2m"]),
        apparent_temperature=float(current_raw["apparent_temperature"]),
        relative_humidity=int(round(current_raw["relative_humidity_2m"])),
        weather_code=current_code,
        condition=weather_code_to_text(current_code),
        wind_speed=float(current_raw["wind_speed_10m"]),
        wind_direction=wind_deg,
        wind_direction_label=degrees_to_compass(wind_deg),
        precipitation=float(current_raw["precipitation"]),
    )

    hourly_times = hourly_raw.get("time", [])
    hourly_temps = hourly_raw.get("temperature_2m", [])
    hourly_codes = hourly_raw.get("weather_code", [])
    hourly = [
        HourlyWeatherItem(
            time=t,
            temperature=float(temp),
            weather_code=int(code),
            condition=weather_code_to_text(int(code)),
        )
        for t, temp, code in zip(hourly_times, hourly_temps, hourly_codes)
    ]

    daily_dates = daily_raw.get("time", [])
    daily_codes = daily_raw.get("weather_code", [])
    daily_max = daily_raw.get("temperature_2m_max", [])
    daily_min = daily_raw.get("temperature_2m_min", [])
    daily_sunrise = daily_raw.get("sunrise", [])
    daily_sunset = daily_raw.get("sunset", [])
    daily = [
        DailyWeatherItem(
            date=d,
            weather_code=int(code),
            condition=weather_code_to_text(int(code)),
            temperature_max=float(tmax),
            temperature_min=float(tmin),
            sunrise=sr,
            sunset=ss,
        )
        for d, code, tmax, tmin, sr, ss in zip(
            daily_dates, daily_codes, daily_max, daily_min, daily_sunrise, daily_sunset
        )
    ]

    payload = WeatherForecastResponse(
        latitude=float(data.get("latitude", latitude)),
        longitude=float(data.get("longitude", longitude)),
        timezone=str(data.get("timezone", "UTC")),
        current=current,
        hourly=hourly,
        daily=daily,
    )
    _forecast_cache[cache_key] = (now + _FORECAST_CACHE_TTL, payload)
    return payload


async def get_complete_weather(latitude: float, longitude: float) -> CompleteWeatherResponse:
    forecast = await get_forecast(latitude=latitude, longitude=longitude)
    today = forecast.daily[0] if forecast.daily else None
    return CompleteWeatherResponse(
        latitude=forecast.latitude,
        longitude=forecast.longitude,
        timezone=forecast.timezone,
        current=forecast.current,
        sunrise=today.sunrise if today else None,
        sunset=today.sunset if today else None,
        hourly=forecast.hourly[:48],
        daily=forecast.daily,
    )
