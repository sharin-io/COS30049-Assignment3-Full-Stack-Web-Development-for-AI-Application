import axios from "axios";
import type { AQIData } from "../types/aqi.types";
import { API_BASE } from "../api/aqi";

type SearchResult = {
  uid: number;
  name: string;
  aqi: number | null;
  time: string;
  url: string;
  geo: [number, number] | null;
};

export const waqiApi = {
  async search(keyword: string): Promise<SearchResult[]> {
    const response = await axios.get(`${API_BASE}/api/waqi/search`, {
      params: { keyword },
    });
    return response.data?.data || [];
  },

  async getCityFeed(city: string, suppressErrors = false): Promise<AQIData | null> {
    try {
      const response = await axios.get(
        `${API_BASE}/api/waqi/city/${encodeURIComponent(city)}`
      );
      return response.data;
    } catch (error) {
      if (suppressErrors) return null;
      throw error;
    }
  },

  async getCurrentLocationFeed(): Promise<AQIData> {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported in this browser."));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, () => {
        reject(new Error("Unable to read your current location."));
      });
    });

    const response = await axios.get(`${API_BASE}/api/waqi/location`, {
      params: {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      },
    });
    return response.data;
  },
};

export default waqiApi;
