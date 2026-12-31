# AirAware: Air Quality and Health Application

COS30049 project. A full-stack web application for checking air quality in Malaysia, Singapore, and Thailand. It combines live WAQI readings, historical data from 2014 to 2024, maps, charts, health guidance, and a 6-month AQI prediction model.

Daily AQI and weather records are combined into `Back-End/ML/data/Final.csv`: 61,581 rows, 3 countries, 18 regions, from 2014-01-01 to 2024-12-31. The Test page sends country, region, date, temperature, humidity, and wind speed to an XGBoost forecast, which returns 180 daily AQI values. The app then maps AQI into these health categories:

| Category | AQI |
|----------|-----|
| Good | 0-50 |
| Moderate | 51-100 |
| Unhealthy for Sensitive Groups | 101-150 |
| Unhealthy | 151-200 |
| Very Unhealthy | 201-300 |
| Hazardous | 301+ |

**Live demo:** [https://cos30049-assignment3-full-stack-web-imta.onrender.com](https://cos30049-assignment3-full-stack-web-imta.onrender.com)

The demo is hosted on Render. Free services sleep after inactivity, so the first load can take longer.

## Pages

| Page | What it shows |
|------|---------------|
| **Home** | Search a city or use current location. Shows AQI, pollutants, weather, and health advice |
| **Map** | Regional AQI categories for Malaysia, Thailand, and Singapore. Country and date can be changed |
| **Data Visualization** | Historical charts, annual insights, and location comparison by country and region |
| **Test** | Enter country, region, date, temperature, humidity, and wind speed to generate a 6-month AQI forecast |
| **Education** | AQI categories, pollutants, and health guidance |
| **About** | Project background |

## Features

- **Real-time AQI Data**: Live air quality data from the WAQI API, with city search and locate-me
- **Interactive Data Visualization**: Historical charts using D3.js
- **ML-Powered Predictions**: XGBoost model for 6-month AQI forecasting
- **Responsive Design**: Usable on mobile and desktop
- **Dark Mode Support**: Light and dark theme toggle
- **Interactive Maps**: Regional AQI maps for Malaysia, Thailand, and Singapore
- **Input Validation**: Prediction inputs are checked on the frontend and backend
- **Health Guidance**: AQI category, pollutant details, and education content

The 6-month forecast is a main feature. FastAPI reads the historical table, fits the model on the selected region's rows, and returns daily values for the next 180 days. Map categories are read from the same CSV.

## Contribution

- **Yadanar Theint**, Data Analyst and Project Coordinator: Malaysia and Thailand data collection and cleaning, project coordination
- **Shin Thant Thi Ri**, Technical Lead and UI/UX Designer: UI/UX design, Singapore data and EDA, repository structure, WAQI API and search
- **Aung Si Hein**, ML Engineer and Systems Architect: model notebooks, classification, regression, clustering, and initial full-stack setup

This is a group project. The application, maps, charts, and forecast flow are team deliverables.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, D3.js
- **Backend**: Node.js, Express, FastAPI
- **Machine learning**: XGBoost 6-month AQI prediction model, pandas
- **Live data**: WAQI API
- **Hosting**: Render

## Repository layout

```
├── Back-End/
│   ├── server.js          Express API for history, maps, live AQI, and predictions (port 3001)
│   ├── main.py            FastAPI service that runs the 6-month XGBoost forecast (port 8000)
│   ├── start.sh           starts both backend services
│   └── ML/
│       ├── data/Final.csv historical AQI and weather table
│       └── ML_model/      forecast, classification, and clustering code
└── Front-End/             React dashboard (port 5173)
    └── public/geo/        GeoJSON maps for Malaysia, Singapore, and Thailand
```

The frontend talks to Express. Express returns historical records, map categories, and live WAQI data, and forwards prediction requests to FastAPI.

Data cleaning, EDA, and the original model notebooks are in [COS30049-Computing-Technology-Innovation-Project-by-YSA](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA). Use this repository to run or view the web app.

## Run it locally

You need Node.js 20+, Python 3.10+, and a [WAQI token](https://aqicn.org/data-platform/token/). Copy the env files, then set `WAQI_TOKEN` in `Back-End/.env`.

```bash
cp Back-End/.env.example Back-End/.env
cp Front-End/.env.example Front-End/.env
```

Open two terminals from the repository root.

**1. Backends**
```bash
cd Back-End
chmod +x start.sh
./start.sh
```

`start.sh` creates `venv` if needed, installs Python and Node packages, then starts FastAPI on port 8000 and Express on port 3001.

**2. Frontend**
```bash
cd Front-End
npm install
npm run dev
```

Then open:

- Frontend: http://localhost:5173
- Express API: http://localhost:3001
- FastAPI docs: http://localhost:8000/docs

Live AQI needs a valid `WAQI_TOKEN`. Predictions need both backends. Manual backend setup is in [`Back-End/README.md`](Back-End/README.md).

## Configuration

Copy each `.env.example` to `.env`. Do not commit `.env` files or a real token.

- `Front-End/.env.example`: `VITE_API_URL`, the Express address
- `Back-End/.env.example`: `WAQI_TOKEN`, `PORT`, and `FASTAPI_URL`

## API Documentation

Full endpoint notes are in [`Back-End/README.md`](Back-End/README.md).

Express, `http://localhost:3001`:

- `GET /api/data`: historical AQI data
- `GET /api/classification`: historical AQI categories for the map
- `GET /api/regions`: available regions
- `POST /api/predict`: 6-month AQI forecast
- `GET /api/waqi/city/:city`: live AQI for a city
- `GET /api/waqi/search`: station search

FastAPI, `http://localhost:8000`:

- `POST /predict`: prediction endpoint
- `GET /docs`: Swagger UI

## Troubleshooting

- **Live demo is slow at first**: Render free services sleep after inactivity
- **Home page cannot load AQI**: check `WAQI_TOKEN` in `Back-End/.env`, and that `VITE_API_URL` points to Express
- **Prediction fails**: FastAPI should be running, and `FASTAPI_URL` should match it
- **Permission error on start.sh**: run `chmod +x Back-End/start.sh`

## Data sources

- [WAQI](https://aqicn.org/) live air-quality readings
- Historical AQI and weather records for Malaysia, Singapore, and Thailand, 2014 to 2024
- Country cleaning notes and notebooks in the [YSA data repository](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA)

## License

This project is for educational purposes (COS30049 Assignment 3).
