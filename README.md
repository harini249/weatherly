# Weatherly

A full-stack, responsive weather dashboard built with **React**, **TypeScript**, **Tailwind CSS**, **Python**, and **FastAPI**, powered by the free **Open-Meteo** weather and geocoding APIs.

---

## Project Objective

Weatherly provides a clean, fast, and accessible interface for checking real-time weather conditions, upcoming hourly forecasts, interactive temperature trends, and 7-day outlooks for any city worldwide or the user's current browser location—without requiring paid weather subscriptions, API keys, or a database.

---

## Key Features

- **Real-time weather dashboard** displaying live temperature, feels-like temperature, condition, and local date/time.
- **City search with location selection** showing matching cities along with state/region and country so users can pick the right location.
- **Current weather details** including humidity, wind speed, compass wind direction with matching full descriptions (e.g., `NE` → `Northeast`, `WSW` → `West-Southwest`), precipitation, sunrise, and sunset.
- **Upcoming hourly forecast** starting from the selected city's current local hour (`Now`) and rolling cleanly across midnight and different timezones.
- **7-day forecast** with daily conditions, icons, and high/low temperatures.
- **Interactive temperature chart** powered by Recharts with responsive sizing, local time labels, tooltips showing temperature and condition, and empty-data handling.
- **Browser geolocation** that requests permission only when the user clicks the **Location** button and handles permission denied, unavailable location, and timeout errors.
- **Loading and error handling** with spinners, blank-search validation, empty states, and user-friendly error banners.
- **Responsive layout** optimized for desktop, tablet, and mobile screens (`360px`–`430px`+).

---

## Technology Stack

### Frontend
| Technology | Purpose |
| :--- | :--- |
| **React** (`^19.3.1`) | Component-based UI library |
| **TypeScript** (`~7.1.2`) | Static typing and safer API integration |
| **Vite** (`^8.4.5`) | Fast development server and production bundler |
| **Tailwind CSS** (`^4.3.5`) | Utility-first styling and responsive layout |
| **Axios** (`^1.23.0`) | HTTP client for communicating with FastAPI |
| **Recharts** (`^3.11.3`) | Responsive hourly temperature line chart |
| **Lucide React** (`^1.96.0`) | Clean weather and UI icons |
| **React Router DOM** (`^7.18.8`) | Client-side routing support (installed) |

### Backend
| Technology | Purpose |
| :--- | :--- |
| **Python** (`3.12`) | Backend runtime |
| **FastAPI** | High-performance REST API framework with automatic Swagger UI |
| **Uvicorn** | ASGI server for running FastAPI |
| **HTTPX** | Async HTTP client for calling Open-Meteo APIs |
| **Pydantic** | Request/response schema validation |

### External APIs
| Service | Purpose |
| :--- | :--- |
| **Open-Meteo Geocoding API** | Converts city search queries into coordinates and metadata |
| **Open-Meteo Forecast API** | Provides current, hourly, and 7-day weather forecasts |

### Testing & Tooling
| Tool | Purpose |
| :--- | :--- |
| **Pytest** | Automated backend API testing |
| **TypeScript (`tsc -b`)** | Frontend type checking during builds |
| **Oxlint** | Frontend linting script (`npm run lint`) |

---

## System Architecture & Workflow

```mermaid
flowchart TD
    A["User opens Weatherly"] --> B["React + TypeScript displays dashboard"]
    B --> C{"User Action"}
    C -->|"Searches for a city"| D["Axios sends GET /api/weather/search"]
    C -->|"Clicks Location button"| E["Browser Geolocation returns lat / lon"]
    D --> F["FastAPI validates query parameters"]
    F --> G["HTTPX calls Open-Meteo Geocoding API"]
    G --> H["Matching cities returned to React"]
    H --> I["User selects a city (lat / lon)"]
    I --> J["Axios sends GET /api/weather/complete"]
    E --> J
    J --> K["FastAPI validates coordinates & checks TTL cache"]
    K --> L["HTTPX calls Open-Meteo Forecast API"]
    L --> M["FastAPI formats current, hourly & 7-day data"]
    M --> N["Structured JSON returned via Axios"]
    N --> O["React renders weather details, hourly strip, Recharts chart & 7-day forecast"]
```

### Component Responsibilities

| Component | Responsibility |
| :--- | :--- |
| **React + TypeScript** | Renders the responsive UI, manages search/location/loading/error states, and enforces typed data flow. |
| **Axios** | Sends HTTP requests from the frontend to FastAPI (`GET /api/weather/search`, `GET /api/weather/complete`). |
| **Python + FastAPI** | Exposes REST endpoints, validates incoming parameters, handles CORS, manages in-memory TTL caching, and structures JSON responses with Pydantic. |
| **HTTPX** | Performs asynchronous HTTP requests from FastAPI to Open-Meteo with timeouts and error handling. |
| **Open-Meteo Geocoding API** | Resolves city search queries into matching locations with state/region, country, latitude, and longitude. |
| **Open-Meteo Forecast API** | Provides live current weather, hourly temperatures/codes, sunrise/sunset, and 7-day forecasts for the given coordinates. |
| **Recharts** | Renders the interactive, responsive hourly temperature trend line chart with tooltips. |

---

## Project Folder Structure

```text
Weather App/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI app, CORS config, /api/health
│   │   ├── schemas.py              # Pydantic response schemas
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   └── weather.py          # /api/weather/* route handlers
│   │   └── services/
│   │       ├── __init__.py
│   │       └── open_meteo.py       # Async HTTPX Open-Meteo client & TTL cache
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── test_health.py          # Health endpoint test
│   │   └── test_weather.py         # Weather endpoint, validation, cache & error tests
│   └── requirements.txt            # Backend Python dependencies
├── frontend/
│   ├── public/                     # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── CurrentWeather.tsx  # Main hero weather card
│   │   │   ├── Header.tsx          # Sticky header with Weatherly branding
│   │   │   ├── HourlyForecast.tsx  # Horizontally scrollable upcoming hours
│   │   │   ├── SearchBar.tsx       # City search input & Location button
│   │   │   ├── TemperatureChart.tsx# Recharts hourly temperature line chart
│   │   │   ├── WeatherDetails.tsx  # 6 detail cards (humidity, wind, sunrise/sunset)
│   │   │   ├── WeatherIcon.tsx     # Lucide icon mapper
│   │   │   └── WeeklyForecast.tsx  # 7-day outlook list
│   │   ├── data/
│   │   │   └── mockWeather.ts      # Unused Stage 3 mock data reference
│   │   ├── pages/
│   │   │   └── Dashboard.tsx       # Main dashboard state & API orchestration
│   │   ├── services/
│   │   │   └── weatherApi.ts       # Axios client & data mapping helpers
│   │   ├── types/
│   │   │   └── weather.ts          # TypeScript interfaces
│   │   ├── App.tsx                 # Root component
│   │   ├── index.css               # Tailwind CSS v4 & base styles
│   │   └── main.tsx                # React entry point
│   ├── .env.example                # Example frontend environment variables
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

---

## Backend API Endpoints

Verified directly from `backend/app/main.py` and `backend/app/routes/weather.py`:

| Method | Endpoint | Query Parameters | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | None | Health check returning `{"status": "ok", "service": "weatherly-api"}` |
| `GET` | `/api/weather/search` | `city` (required, 1–100 chars), `count` (optional, default `10`, range `1–20`) | Search matching cities via Open-Meteo Geocoding API |
| `GET` | `/api/weather/forecast` | `latitude` (required, `-90` to `90`), `longitude` (required, `-180` to `180`) | Retrieve current, hourly, and 7-day forecast data |
| `GET` | `/api/weather/complete` | `latitude` (required, `-90` to `90`), `longitude` (required, `-180` to `180`) | Complete weather payload formatted for the dashboard (includes today's sunrise/sunset and up to 48 hourly entries for timezone rollover) |

Interactive API documentation is available automatically via Swagger UI at:
- `http://127.0.0.1:8000/docs`

---

## Open-Meteo API Integration & Attribution

Weatherly uses **free Open-Meteo endpoints** and requires **no API key, subscription, or payment**:

- Geocoding API: https://geocoding-api.open-meteo.com/v1/search
- Forecast API: https://api.open-meteo.com/v1/forecast
- Official Documentation: https://open-meteo.com/en/docs
- Geocoding Docs: https://open-meteo.com/en/docs/geocoding-api

> Weather data provided by [Open-Meteo.com](https://open-meteo.com/).

---

## Installation & Local Setup (Windows)

### Prerequisites
- **Node.js** and **npm**
- **Python 3.12**

### 1. Backend Setup
From the project root:
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```
The backend will run at `http://127.0.0.1:8000` (Swagger UI: `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup
Open a second terminal from the project root:
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
The frontend will run at `http://localhost:5173/`.

### Environment Variable Configuration
`frontend/.env.example` contains:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```
Copy `.env.example` to `.env` and update `VITE_API_BASE_URL` if your FastAPI backend runs on a different host or port.

---

## Testing Instructions

### Backend Tests (Pytest)
From the project root:
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest -v
```
Tests cover the `/api/health` endpoint, city search (multiple & empty results), parameter validation (`422`), forecast & complete endpoints, in-memory caching, and upstream timeout handling (`504`).

### Frontend Build & Type Check
From the project root:
```powershell
cd frontend
npm run build
```

---

## Application Screenshots

> Screenshots will be added manually from the running application.

### Desktop Dashboard
![Weatherly Desktop Dashboard](screenshots/dashboard.png)

### City Search
![Weatherly City Search Results](screenshots/city-search.png)

### Hourly Temperature Chart
![Weatherly Hourly Temperature Chart](screenshots/temperature-chart.png)

### Mobile Responsive View
![Weatherly Mobile Responsive View](screenshots/mobile-view.png)

---

## Future Enhancements

- Reverse geocoding to display the nearest city name for browser geolocation coordinates.
- Temperature unit toggle (`°C` / `°F`).
- Saved favorite cities using `localStorage`.
- Dark mode toggle.
- Automated frontend component tests.

---

## Author & Repository

- **Author:** Harini K
- **GitHub Repository:** https://github.com/harini249/weatherly
