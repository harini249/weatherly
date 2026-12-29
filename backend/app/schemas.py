from pydantic import BaseModel, Field


class CityResult(BaseModel):
    id: int | None = None
    name: str
    country: str | None = None
    country_code: str | None = None
    admin1: str | None = None
    latitude: float
    longitude: float
    timezone: str | None = None


class CitySearchResponse(BaseModel):
    query: str
    count: int
    results: list[CityResult]
    attribution: str = "Weather data by Open-Meteo.com"


class CurrentWeather(BaseModel):
    time: str
    temperature: float
    apparent_temperature: float
    relative_humidity: int
    weather_code: int
    condition: str
    wind_speed: float
    wind_direction: int
    wind_direction_label: str
    precipitation: float


class HourlyWeatherItem(BaseModel):
    time: str
    temperature: float
    weather_code: int
    condition: str


class DailyWeatherItem(BaseModel):
    date: str
    weather_code: int
    condition: str
    temperature_max: float
    temperature_min: float
    sunrise: str
    sunset: str


class WeatherForecastResponse(BaseModel):
    latitude: float
    longitude: float
    timezone: str
    current: CurrentWeather
    hourly: list[HourlyWeatherItem]
    daily: list[DailyWeatherItem]
    attribution: str = "Weather data by Open-Meteo.com"


class CompleteWeatherResponse(BaseModel):
    latitude: float
    longitude: float
    timezone: str
    current: CurrentWeather
    sunrise: str | None = Field(default=None, description="Today's sunrise ISO timestamp")
    sunset: str | None = Field(default=None, description="Today's sunset ISO timestamp")
    hourly: list[HourlyWeatherItem]
    daily: list[DailyWeatherItem]
    attribution: str = "Weather data by Open-Meteo.com"
