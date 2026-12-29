const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const csv = require("csvtojson");
const axios = require('axios');

function loadLocalEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (key && process.env[key] == null) {
      process.env[key] = value;
    }
  }
}

loadLocalEnv();

const PORT = Number(process.env.PORT) || 3001;
const FASTAPI_URL = (process.env.FASTAPI_URL || "http://localhost:8000").replace(/\/$/, "");

app.use(cors());
app.use(express.json());

// WAQI API Configuration
const WAQI_TOKEN = process.env.WAQI_TOKEN;
const WAQI_BASE_URL = 'https://api.waqi.info';

if (!WAQI_TOKEN) {
  console.warn("WAQI_TOKEN is not set. Live AQI endpoints will fail until it is configured.");
}

// Helper function to transform WAQI response to our AQIData format
function transformWAQIData(data) {
  // Extract city and country from name (format: "City (Country)" or "City, Country")
  const cityName = data.city.name.split(/[\(,]/)[0].trim();
  const countryMatch = data.city.name.match(/\(([^)]+)\)|,\s*([^,]+)$/);
  const country = countryMatch ? (countryMatch[1] || countryMatch[2]).trim() : 'Unknown';

  return {
    city: cityName,
    country,
    aqi: data.aqi,
    pollutants: {
      pm25: data.iaqi.pm25?.v || 0,
      pm10: data.iaqi.pm10?.v || 0,
      o3: data.iaqi.o3?.v || 0,
      co: data.iaqi.co?.v,
      no2: data.iaqi.no2?.v,
      so2: data.iaqi.so2?.v,
    },
    temperature: data.iaqi.t?.v || 0,
    humidity: data.iaqi.h?.v || 0,
    windSpeed: data.iaqi.w?.v || 0,
    mainPollutant: data.dominentpol || 'pm25',
    geo: data.city.geo,
  };
}

function categorizeAqi(aqi) {
  if (!Number.isFinite(aqi)) return null;
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

let classificationCache = null;

function loadClassificationData() {
  if (classificationCache) return classificationCache;

  const csvPath = path.join(__dirname, "ML/data/Final.csv");
  const csvText = fs.readFileSync(csvPath, "utf8");
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim());
  const headers = lines[0].split(",");

  const orgData = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    const row = {};
    headers.forEach((header, index) => {
      row[header.trim()] = cols[index] ? cols[index].trim() : null;
    });

    const aqi = row.AQI != null ? Number(row.AQI) : NaN;
    row.AQI = Number.isFinite(aqi) ? aqi : null;
    row.AQI_Category = categorizeAqi(row.AQI);
    orgData.push(row);
  }

  classificationCache = [{ org_data: orgData }];
  return classificationCache;
}

// Classification Result
// Map and historical category views only need AQI categories from Final.csv.
// Training the classifier on every request made this payload slow and oversized.
app.get("/api/classification", async (req, res) => {
  try {
    const classifier = loadClassificationData();
    res.json({ classifier });
  } catch (err) {
    console.error("Error loading classification data:", err.message);
    res.status(500).json({
      message: "Error loading classification data",
      error: err.message
    });
  }
});

// Regression Result
app.get("/api/regression", async (req, res) => {
  try {
    const response = await axios.post(`${FASTAPI_URL}/regressor`, {});

    console.log(response.data);

    const regressor = response.data.regressor || [];

    res.json({ regressor });

  } catch (err) {
    console.error("Error fetching regression result:", err.response?.data || err.message);
    res.status(500).json({
      message: "Error fetching regression result from FastAPI",
      error: err.response?.data || err.message
    });
  }
});

app.get("/api/data", async (req, res) => {
  try {
    const fs = require("fs");
    const csv = fs.readFileSync("ML/data/Final.csv", "utf8");

    const lines = csv.split("\n");
    const headers = lines[0].split(",");

    const json = lines.slice(1).map(line => {
      const cols = line.split(",");
      let row = {};
      headers.forEach((h, i) => {
        row[h.trim()] = cols[i] ? cols[i].trim() : null;
      });
      return row;
    });

    res.json(json);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load data" });
  }
});

// ----------------------------------------
// Real-time prediction endpoint (VALIDATION ADDED HERE)
// ----------------------------------------
app.post("/api/predict", async (req, res) => {
  const payload = req.body;

  // -------------------------
  // INPUT VALIDATION
  // -------------------------
  const errors = [];

  if (!payload.country) errors.push("country is required");
  if (!payload.region) errors.push("region is required");
  if (!payload.date) errors.push("date is required");

  if (payload.temperature == null || isNaN(payload.temperature))
    errors.push("temperature must be a valid number");


  if (payload.relative_humidity == null || isNaN(payload.relative_humidity))
    errors.push("relative_humidity must be a valid number");

  if (payload.wind_speed == null || isNaN(payload.wind_speed))
    errors.push("wind_speed must be a valid number");

  // Optional realistic range validation
  if (payload.temperature < -50 || payload.temperature > 60)
    errors.push("temperature out of valid range (-50 to 60)");

  if (payload.relative_humidity < 0 || payload.relative_humidity > 100)
    errors.push("relative_humidity must be between 0 and 100");

  if (payload.wind_speed < 0 || payload.wind_speed > 200)
    errors.push("wind_speed is unrealistic (0–200)");

  // -------------------------
  // REGION VALIDATION - Verify region exists for the country
  // -------------------------
  if (payload.country && payload.region) {
    const regionsData = {
      Malaysia: [
        "AlorSetar", "KualaLumpur", "JohorBahru", "Kuantan", "Penang",
        "Melaka", "Ipoh", "KotaKinabalu", "Kuching"
      ],
      Thailand: [
        "Bangkok", "ChiangMai", "Phuket", "Pattaya", "UdonThani",
        "HatYai", "Rayong", "KhonKaen"
      ],
      Singapore: [
        "Central", "North", "East", "West", "South"
      ]
    };

    const validRegions = regionsData[payload.country];
    if (!validRegions || !validRegions.includes(payload.region)) {
      errors.push(`Invalid region '${payload.region}' for country '${payload.country}'. Valid regions: ${validRegions ? validRegions.join(', ') : 'none'}`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Invalid input",
      details: errors,
    });
  }

  // -------------------------
  // END VALIDATION
  // -------------------------

  try {
    // Forward the correct payload structure to Python backend
    const pythonPayload = {
      country: payload.country,
      region: payload.region,
      temperature: payload.temperature,
      relative_humidity: payload.relative_humidity,
      wind_speed: payload.wind_speed,
      date: payload.date
    };

    const response = await axios.post(`${FASTAPI_URL}/predict`, pythonPayload);

    console.log("Predict result:", response.data);

    res.json(response.data);

  } catch (err) {
    console.error("Error fetching prediction:", err.response?.data || err.message);

    // Handle validation errors from Python backend
    if (err.response?.status === 422) {
      return res.status(400).json({
        error: "Validation error",
        details: err.response.data?.detail || err.message
      });
    }

    res.status(500).json({
      error: "Prediction failed",
      details: err.response?.data || err.message
    });
  }
});

// ----------------------------------------
// Regions endpoint
// ----------------------------------------
app.get("/api/regions", async (req, res) => {
  const country = req.query.country;

  const regionsData = {
    Malaysia: [
      "AlorSetar", "KualaLumpur", "JohorBahru", "Kuantan", "Penang",
      "Melaka", "Ipoh", "KotaKinabalu", "Kuching"
    ],
    Thailand: [
      "Bangkok", "ChiangMai", "Phuket", "Pattaya", "UdonThani",
      "HatYai", "Rayong", "KhonKaen"
    ],
    Singapore: [
      "Central", "North", "East", "West", "South"
    ]
  };

  if (!country) {
    return res.json({
      success: true,
      countries: regionsData
    });
  }

  return res.json({
    success: true,
    country,
    regions: regionsData[country] || []
  });
});

// ----------------------------------------
// WAQI API Proxy Endpoints
// ----------------------------------------
// Get AQI data for a specific city
// Support both path parameter and query parameter for flexibility
app.get("/api/waqi/city/:city", async (req, res) => {
  // Prefer query parameter if provided (handles hyphens better)
  // Otherwise use path parameter
  let city = req.query.name || req.params.city;

  if (!city) {
    return res.status(400).json({
      error: "City name is required",
      status: 'error'
    });
  }

  // Decode the city name in case it was URL encoded
  try {
    city = decodeURIComponent(city);
  } catch (e) {
    // If decoding fails, use the original
    console.warn("Failed to decode city name:", city);
  }

  try {
    const response = await axios.get(
      `${WAQI_BASE_URL}/feed/${city}/?token=${WAQI_TOKEN}`
    );

    if (response.data.status === 'error') {
      return res.status(400).json({
        error: response.data.msg || 'Failed to fetch AQI data',
        status: 'error'
      });
    }

    if (!response.data.data) {
      return res.status(404).json({
        error: 'No data available',
        status: 'error'
      });
    }

    const transformedData = transformWAQIData(response.data.data);
    res.json(transformedData);
  } catch (err) {
    console.error("Error fetching WAQI city data:", err.response?.data || err.message);
    res.status(500).json({
      error: "Failed to fetch AQI data",
      message: err.response?.data?.msg || err.message
    });
  }
});

// Get AQI data based on geolocation
app.get("/api/waqi/location", async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({
      error: "Latitude and longitude are required",
      status: 'error'
    });
  }

  try {
    const response = await axios.get(
      `${WAQI_BASE_URL}/feed/geo:${lat};${lon}/?token=${WAQI_TOKEN}`
    );

    if (response.data.status === 'error') {
      return res.status(400).json({
        error: response.data.msg || 'Failed to fetch AQI data',
        status: 'error'
      });
    }

    if (!response.data.data) {
      return res.status(404).json({
        error: 'No data available',
        status: 'error'
      });
    }

    const transformedData = transformWAQIData(response.data.data);
    res.json(transformedData);
  } catch (err) {
    console.error("Error fetching WAQI location data:", err.response?.data || err.message);
    res.status(500).json({
      error: "Failed to fetch AQI data",
      message: err.response?.data?.msg || err.message
    });
  }
});

// Get AQI data for multiple cities
app.post("/api/waqi/cities", async (req, res) => {
  const { cities } = req.body;

  if (!Array.isArray(cities) || cities.length === 0) {
    return res.status(400).json({
      error: "cities must be a non-empty array",
      status: 'error'
    });
  }

  try {
    const promises = cities.map(async (city) => {
      try {
        const response = await axios.get(
          `${WAQI_BASE_URL}/feed/${city}/?token=${WAQI_TOKEN}`
        );

        if (response.data.status === 'error' || !response.data.data) {
          return null; // Skip failed cities
        }

        return transformWAQIData(response.data.data);
      } catch (err) {
        console.error(`Error fetching data for ${city}:`, err.message);
        return null; // Skip failed cities
      }
    });

    const results = await Promise.all(promises);
    const validResults = results.filter(result => result !== null);

    res.json(validResults);
  } catch (err) {
    console.error("Error fetching multiple city feeds:", err.message);
    res.status(500).json({
      error: "Failed to fetch city feeds",
      message: err.message
    });
  }
});

// Search for stations/cities using WAQI search API
app.get("/api/waqi/search", async (req, res) => {
  const { keyword } = req.query;

  if (!keyword || keyword.trim() === '') {
    return res.status(400).json({
      error: "Keyword is required",
      status: 'error'
    });
  }

  try {
    const response = await axios.get(
      `${WAQI_BASE_URL}/search/?token=${WAQI_TOKEN}&keyword=${encodeURIComponent(keyword)}`
    );

    if (response.data.status !== 'ok') {
      return res.status(400).json({
        error: response.data.message || 'Failed to search',
        status: 'error'
      });
    }

    // Transform the search results to a simpler format
    // WAQI API returns: { status: "ok", data: [{ uid, aqi, time: {stime, tz}, station: {name, geo, url} }] }
    const results = (response.data.data || []).map((item) => ({
      uid: item.uid || item.idx, // Use uid or idx as fallback
      name: item.station?.name || item.city?.name || '',
      aqi: item.aqi !== null && item.aqi !== undefined ? parseInt(item.aqi) : null,
      time: item.time?.stime || item.time?.s || '',
      url: item.station?.url || item.city?.url || '',
      geo: item.station?.geo || item.city?.geo || null
    }));

    res.json({
      status: 'ok',
      data: results
    });
  } catch (err) {
    console.error("Error searching WAQI:", err.response?.data || err.message);
    res.status(500).json({
      error: "Failed to search",
      message: err.response?.data?.message || err.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () =>
  console.log(`Server running on http://0.0.0.0:${PORT}`)
);
