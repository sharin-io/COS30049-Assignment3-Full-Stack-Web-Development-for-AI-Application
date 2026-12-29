# COS30049 - Assignment 3: Full-Stack Web Development for AI Application

**AirAware: Air Quality and Health Application**

AirAware is a full-stack web application for checking air quality in Malaysia, Singapore, and Thailand. It combines live AQI readings, historical data from 2014 to 2024, interactive maps and charts, and a machine learning forecast.

**Live demo:** [https://cos30049-assignment3-full-stack-web-imta.onrender.com](https://cos30049-assignment3-full-stack-web-imta.onrender.com)

The demo is hosted on Render. Free services sleep after inactivity, so the first load can take a little longer.

## Assignment Information

- **Course**: COS30049 - Full-Stack Web Development for AI Application
- **Assignment**: Assignment 3
- **Project**: AirAware: Air Quality and Health Application
- **Team**: Yadanar Theint, Shin Thant Thi Ri, Aung Si Hein
- **Technology Stack**: React, TypeScript, FastAPI, Node.js, XGBoost

## Project Description

Public AQI sites usually show a number and stop there. AirAware is built so a user can search a city, see the current air quality, understand what that value means for health, look at past trends, and try a forecast.

The app covers **3 countries** and **18 regions**. Historical records run from **2014-01-01 to 2024-12-31**. Live readings come from the WAQI API. Forecasts use an XGBoost model served by FastAPI.

The frontend is React. It calls an Express API. Express returns live WAQI data, historical records, and map categories, and forwards prediction requests to FastAPI.

The historical dataset and model notebooks come from the earlier team project: [COS30049 Computing Technology Innovation Project (YSA)](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA). That repository holds the cleaned country data, EDA notebooks, and model training work used before this web app.

### Pages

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

## Table of Contents

- [Assignment Information](#assignment-information)
- [Project Description](#project-description)
- [Features](#features)
- [Live Demo](#live-demo)
- [Related Repository](#related-repository)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Technology Stack](#technology-stack)
- [Development Guide](#development-guide)
- [Troubleshooting](#troubleshooting)

## Live Demo

| Service | URL |
| --- | --- |
| Web app | https://cos30049-assignment3-full-stack-web-imta.onrender.com |
| Express API | https://cos30049-assignment3-full-stack-web-0lr1.onrender.com |
| FastAPI docs | https://cos30049-assignment3-full-stack-web.onrender.com/docs |

To try it quickly: search **Kuala Lumpur** on Home, open **Map**, then run a forecast on **Test**.

## Related Repository

This Assignment 3 repo is the web application. The data cleaning, EDA, and model notebooks are in a separate GitHub project:

**[COS30049-Computing-Technology-Innovation-Project-by-YSA](https://github.com/Treasure-Mei-box/COS30049-Computing-Technology-Innovation-Project-by-YSA)**

That page documents:
- Country-level raw and cleaned pollutant/weather data
- The combined file `data/FINAL_ANALYSIS.csv` (61,581 rows, 2014 to 2024)
- EDA notebooks and saved figures
- Classification, regression, and clustering notebooks

Use that repository if you want to inspect how the historical dataset was prepared. Use this repository to run or view the web app.

## Prerequisites

- **Python 3.10+** ([Download](https://www.python.org/downloads/))
- **Node.js 20+** ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git**
- A **WAQI API token** ([Get a token](https://aqicn.org/data-platform/token/))

### Verify Installation

```bash
python3 --version
node --version
npm --version
```

## Quick Start

### Option 1: Automated Setup (Recommended)

1. **Clone the repository**:
   ```bash
   git clone https://github.com/sharin-io/COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application.git
   cd COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application
   ```

2. **Create the env files**:
   ```bash
   cp Back-End/.env.example Back-End/.env
   cp Front-End/.env.example Front-End/.env
   ```

   Put your WAQI token in `Back-End/.env`:

   ```env
   WAQI_TOKEN=your_token_here
   PORT=3001
   FASTAPI_URL=http://localhost:8000
   ```

   `Front-End/.env` can stay as:

   ```env
   VITE_API_URL=http://localhost:3001
   ```

   Do not commit `.env` files or a real token.

3. **Start Backend Services**:
   ```bash
   cd Back-End
   chmod +x start.sh
   ./start.sh
   ```

   This script will:
   - Check for Python 3 and Node.js
   - Create a Python virtual environment
   - Install Python and Node.js dependencies
   - Start FastAPI on port 8000
   - Start Express on port 3001

4. **Start Frontend** (in a new terminal):
   ```bash
   cd Front-End
   npm install
   npm run dev
   ```

5. **Open the app**:
   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:3001
   - **FastAPI docs**: http://localhost:8000/docs

### Option 2: Manual Setup

See [Back-End/README.md](./Back-End/README.md) for the manual backend steps.

## Project Structure

```
COS30049-Assignment3-Full-Stack-Web-Development-for-AI-Application/
├── Back-End/
│   ├── main.py
│   ├── server.js
│   ├── requirements.txt
│   ├── package.json
│   ├── start.sh
│   ├── .env.example
│   ├── README.md
│   └── ML/
│       ├── data/
│       │   └── Final.csv
│       └── ML_model/
│           ├── XGBRegressor.py
│           ├── ClassificationModels.py
│           └── ClusteringModel.py
│
├── Front-End/
│   ├── public/geo/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/
│   │   ├── lib/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## API Documentation

Full endpoint notes are in [Back-End/README.md](./Back-End/README.md).

**Local URLs**:
- Express API: `http://localhost:3001`
- FastAPI: `http://localhost:8000`
- FastAPI docs: `http://localhost:8000/docs`

#### Express (port 3001)
- `GET /api/classification` - Historical AQI categories for the map
- `GET /api/regression` - Regression results
- `GET /api/data` - Historical AQI data
- `POST /api/predict` - 180-day AQI forecast
- `GET /api/regions` - Available regions
- `GET /api/waqi/city/:city` - Live AQI for a city
- `GET /api/waqi/location` - Live AQI by coordinates
- `GET /api/waqi/search` - Station search
- `POST /api/waqi/cities` - Live AQI for several cities

#### FastAPI (port 8000)
- `POST /classifier` - Classification endpoint
- `POST /regressor` - Regression endpoint
- `POST /predict` - Prediction endpoint
- `GET /docs` - Swagger UI

## Technology Stack

### Frontend
- **React 19**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Radix UI**
- **D3.js**
- **Axios**

### Backend
- **FastAPI**
- **Node.js / Express**
- **XGBoost**
- **Pandas / NumPy**
- **Uvicorn**

### External API
- **WAQI API** for live air quality data

## Development Guide

### Frontend

```bash
cd Front-End
npm run dev
npm run build
npm run preview
```

### Backend

```bash
cd Back-End
./start.sh
```

## Troubleshooting

See [Back-End/README.md](./Back-End/README.md) for API and env details.

- **Live demo is slow at first**: Render free services sleep after inactivity
- **Home page cannot load AQI**: check `WAQI_TOKEN` in `Back-End/.env`, and that `VITE_API_URL` points to Express
- **Prediction fails**: FastAPI should be running, and `FASTAPI_URL` should match it
- **Permission error on start.sh**: run `chmod +x Back-End/start.sh`
- **Dependency issues**: delete `node_modules` and run `npm install` again
- **Frontend build fails**: run `npm run build` in `Front-End/` and fix the TypeScript errors

## License

This project is for educational purposes (COS30049 Assignment 3).

## Author

Team YSA student submission for COS30049 - Full-Stack Web Development for AI Application

| Name | Student ID |
| --- | --- |
| Yadanar Theint | 104992813 |
| Shin Thant Thi Ri | 104842811 |
| Aung Si Hein | 105229693 |

---
**Last Updated**: 2026-12-29
