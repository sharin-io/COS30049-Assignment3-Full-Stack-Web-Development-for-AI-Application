# COS30049 - Assignment 3: Full-Stack Web Development for AI Application

**AirAware: Air Quality and Health Application**

AirAware is a full-stack web application for checking air quality in Malaysia, Singapore, and Thailand. It combines live AQI readings, historical data from 2014 to 2024, interactive maps and charts, and a machine learning forecast. Public AQI sites usually show a number and stop there, so the app lets a user search a city, read the current air quality, see what that value means for health, review past trends, and try a forecast. Coverage is 3 countries and 18 regions, with historical records from 2014-01-01 to 2024-12-31. The React frontend calls an Express API, which returns WAQI live data, historical records, and map categories, and forwards prediction requests to a FastAPI service running an XGBoost model. The historical dataset and model notebooks come from the earlier team project, [COS30049 Computing Technology Innovation Project (YSA)](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA).

**Live demo:** [https://cos30049-assignment3-full-stack-web-imta.onrender.com](https://cos30049-assignment3-full-stack-web-imta.onrender.com)

The demo is hosted on Render. Free services sleep after inactivity, so the first load can take a little longer.

## Pages

- **Home**: Search a city or use current location. Shows AQI, pollutants, weather, and health advice.
- **Map**: Regional AQI categories for Malaysia, Thailand, and Singapore. Country and date can be changed.
- **Data Visualization**: Historical charts and yearly trends by country and region.
- **Test**: Enter country, region, date, temperature, humidity, and wind speed to generate a 180-day forecast.
- **Education**: AQI categories, pollutants, and health guidance.
- **About**: Project background.

## Features

- **Real-time AQI Data**: Live air quality data from the WAQI API, with city search and locate-me
- **Interactive Data Visualization**: Historical charts using D3.js
- **ML-Powered Predictions**: XGBoost model for 180-day AQI forecasting
- **Responsive Design**: Usable on mobile and desktop
- **Dark Mode Support**: Light and dark theme toggle
- **Interactive Maps**: Regional AQI maps for Malaysia, Thailand, and Singapore
- **Input Validation**: Prediction inputs are checked on the frontend and backend
- **Health Guidance**: AQI category, pollutant details, and education content

## Contribution

- **Yadanar Theint**, Data Analyst and Project Coordinator: Malaysia and Thailand data collection and cleaning, project coordination
- **Shin Thant Thi Ri**, Technical Lead and UI/UX Designer: UI/UX design, Singapore data and EDA, repository structure, WAQI API and search
- **Aung Si Hein**, ML Engineer and Systems Architect: model notebooks, classification, regression, clustering, and initial full-stack setup

This is a group project. The application, maps, charts, and forecast flow are team deliverables.

## Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, D3.js
- **Backend**: Node.js, Express, FastAPI
- **Machine learning**: XGBoost, pandas
- **Live data**: WAQI API
- **Hosting**: Render

## Related Repository

Data cleaning, EDA, and model notebooks are in [COS30049-Computing-Technology-Innovation-Project-by-YSA](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA). That repository holds the country datasets, `FINAL_ANALYSIS.csv`, notebooks, and saved figures. Use this repository to run or view the web app.

## Quick Start

Requires Python 3.10+, Node.js 20+, and a [WAQI token](https://aqicn.org/data-platform/token/).

1. Clone the repository:

```bash
git clone https://github.com/sharin-io/COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application.git
cd COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application
```

2. Create the env files:

```bash
cp Back-End/.env.example Back-End/.env
cp Front-End/.env.example Front-End/.env
```

Set `WAQI_TOKEN` in `Back-End/.env`. Do not commit `.env` files or a real token.

3. Start the backend:

```bash
cd Back-End
chmod +x start.sh
./start.sh
```

4. Start the frontend in a second terminal:

```bash
cd Front-End
npm install
npm run dev
```

5. Open the app:

- Frontend: http://localhost:5173
- Express API: http://localhost:3001
- FastAPI docs: http://localhost:8000/docs

Manual backend setup is in [Back-End/README.md](./Back-End/README.md).

## Project Structure

```
COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application/
├── Back-End/
│   ├── main.py
│   ├── server.js
│   ├── start.sh
│   ├── README.md
│   └── ML/
│       ├── data/Final.csv
│       └── ML_model/
├── Front-End/
│   ├── public/geo/
│   └── src/
└── README.md
```

## API Documentation

Full endpoint notes are in [Back-End/README.md](./Back-End/README.md).

Express, `http://localhost:3001`:

- `GET /api/data`: historical AQI data
- `GET /api/classification`: historical AQI categories for the map
- `GET /api/regions`: available regions
- `POST /api/predict`: 180-day AQI forecast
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

## License

This project is for educational purposes (COS30049 Assignment 3).
