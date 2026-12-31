# AirAware Backend

This folder contains the two backend services used by the AirAware web app.

- **Express** (`server.js`) is the API that the frontend calls. It serves historical data, map categories, region lists, live WAQI data, and prediction requests.
- **FastAPI** (`main.py`) runs the XGBoost 6-month AQI prediction model and other model endpoints.

The frontend should call Express, not FastAPI directly. Product overview and local frontend setup are in the [root README](../README.md).

## Services

| Service | Local URL | Live URL |
| --- | --- | --- |
| Express API | http://localhost:3001 | https://cos30049-assignment3-full-stack-web-0lr1.onrender.com |
| FastAPI | http://localhost:8000 | https://cos30049-assignment3-full-stack-web.onrender.com |
| FastAPI docs | http://localhost:8000/docs | https://cos30049-assignment3-full-stack-web.onrender.com/docs |

## Requirements

- Python 3.10+
- Node.js 20+
- npm
- A WAQI API token from https://aqicn.org/data-platform/token/

Python packages are listed in `requirements.txt`. Node packages are listed in `package.json`.

## Environment Variables

Copy the example file and add your token:

```bash
cp .env.example .env
```

```env
WAQI_TOKEN=your_token_here
PORT=3001
FASTAPI_URL=http://localhost:8000
```

| Variable | Used by | Purpose |
| --- | --- | --- |
| `WAQI_TOKEN` | Express | Required for live AQI and station search |
| `PORT` | Express | Local default is 3001. On Render this is set by the platform |
| `FASTAPI_URL` | Express | FastAPI base URL. Local default is `http://localhost:8000` |

`server.js` loads `Back-End/.env` automatically. Do not commit `.env` or a real token.

If `WAQI_TOKEN` is missing, historical endpoints can still run, but live AQI requests will fail.

## Start the Backend

### Option 1: start.sh

From `Back-End/`:

```bash
chmod +x start.sh
./start.sh
```

The script checks Python and Node, creates `venv` if needed, installs dependencies, then starts FastAPI on port 8000 and Express on port 3001.

### Option 2: Manual start

Terminal 1, FastAPI:

```bash
cd Back-End
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

On Windows, activate with `venv\Scripts\activate`.

Terminal 2, Express:

```bash
cd Back-End
npm install
node server.js
```

Express listens on `0.0.0.0` and uses `PORT` when it is set.

## Express Endpoints

Base URL: `http://localhost:3001`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/data` | Historical AQI rows from `ML/data/Final.csv` |
| `GET` | `/api/classification` | Historical rows plus `AQI_Category` for the map |
| `GET` | `/api/regression` | Regression output from FastAPI `/regressor` |
| `GET` | `/api/regions` | Countries and regions. Optional query: `?country=Malaysia` |
| `POST` | `/api/predict` | 6-month AQI forecast |
| `GET` | `/api/waqi/city/:city` | Live AQI for a city |
| `GET` | `/api/waqi/location?lat=&lon=` | Live AQI by coordinates |
| `GET` | `/api/waqi/search?keyword=` | Station search used by Home autocomplete |
| `POST` | `/api/waqi/cities` | Live AQI for several cities |

`/api/classification` reads categories from the CSV. It does not retrain a model on each request.

### Historical data

```bash
curl http://localhost:3001/api/data
curl http://localhost:3001/api/classification
curl "http://localhost:3001/api/regions?country=Malaysia"
```

`GET /api/data` returns a JSON array. Each row includes country, region, date, AQI, temperature, humidity, and wind speed.

`GET /api/classification` returns `{ "classifier": [ { "org_data": [ ... ] } ] }`. Each record includes `AQI_Category`.

### Predict

`POST /api/predict` returns a 6-month AQI forecast. The model produces daily values for 180 days.

```bash
curl -X POST http://localhost:3001/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "country": "Malaysia",
    "region": "KualaLumpur",
    "temperature": 28.5,
    "relative_humidity": 75,
    "wind_speed": 15,
    "date": "2025-01-01"
  }'
```

| Field | Required | Rules |
| --- | --- | --- |
| `country` | Yes | `Malaysia`, `Thailand`, or `Singapore` |
| `region` | Yes | Must belong to the selected country |
| `temperature` | Yes | Number from -50 to 60 |
| `relative_humidity` | Yes | Number from 0 to 100 |
| `wind_speed` | Yes | Number from 0 to 200 |
| `date` | Yes | `YYYY-MM-DD` |

A successful response includes `predictions`, `start_date`, and `end_date`. Invalid input returns HTTP 400 with a `details` list. If FastAPI returns 422, Express maps that to 400.

Use `relative_humidity` and `wind_speed`. The old field names `humidity` and `wind` are not accepted.

### Live WAQI data

```bash
curl "http://localhost:3001/api/waqi/city/Kuala%20Lumpur"
curl "http://localhost:3001/api/waqi/location?lat=3.1390&lon=101.6869"
curl "http://localhost:3001/api/waqi/search?keyword=Kuala"
```

```bash
curl -X POST http://localhost:3001/api/waqi/cities \
  -H "Content-Type: application/json" \
  -d '{"cities":["Kuala Lumpur","Bangkok","Singapore"]}'
```

A city or location response includes AQI, pollutant values, temperature, humidity, wind speed, and coordinates when WAQI provides them.

## FastAPI Endpoints

Base URL: `http://localhost:8000`

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/predict` | 6-month AQI forecast from country, region, weather, and date |
| `POST` | `/regressor` | Batch regression output |
| `POST` | `/classifier` | Classification model output |
| `GET` | `/docs` | Swagger UI for testing FastAPI in the browser |

FastAPI `/predict` uses the same fields as Express:

```json
{
  "country": "Malaysia",
  "region": "KualaLumpur",
  "temperature": 28.5,
  "relative_humidity": 75.0,
  "wind_speed": 15.0,
  "date": "2025-01-01"
}
```

Open http://localhost:8000/docs to try these endpoints without writing curl commands.

## Render

The live demo uses two backend services from this folder.

| Service | Root directory | Build command | Start command |
| --- | --- | --- | --- |
| Express | `Back-End/` | `npm install` | `node server.js` |
| FastAPI | `Back-End/` | `pip install -r requirements.txt` | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

Set these on Render:

| Service | Variable | Value |
| --- | --- | --- |
| Express | `FASTAPI_URL` | FastAPI service URL |
| Express | `WAQI_TOKEN` | WAQI token |
| Express | `PORT` | Provided by Render |
| Frontend | `VITE_API_URL` | Express service URL |

`VITE_API_URL` is used when the frontend is built. After changing it, rebuild the static site.

## Troubleshooting

- **Express starts but live AQI fails**: check that `WAQI_TOKEN` is set in `.env` or in the Render environment.
- **Predict returns 500**: FastAPI must be running, and `FASTAPI_URL` must point to it.
- **Predict returns 400**: check field names and ranges. Region must match the selected country.
- **Port already in use**: stop the process using 3001 or 8000, or change `PORT` for Express.
- **`start.sh` permission denied**: run `chmod +x start.sh`.
- **Python packages fail to install**: recreate `venv` and install from `requirements.txt` again.
- **Map or history endpoints fail**: confirm `ML/data/Final.csv` exists in this folder.
