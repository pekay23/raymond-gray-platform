"use client";

import { useCallback, useRef } from "react";

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

export interface GeocodingResult {
  address: string;
  latitude: number;
  longitude: number;
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const MIN_INTERVAL_MS = 1100; // Nominatim requires max 1 req/sec

export function useGeocoding() {
  const lastRequestTime = useRef(0);

  const throttledFetch = useCallback(async (url: string): Promise<Response> => {
    const now = Date.now();
    const elapsed = now - lastRequestTime.current;
    if (elapsed < MIN_INTERVAL_MS) {
      await new Promise((r) => setTimeout(r, MIN_INTERVAL_MS - elapsed));
    }
    lastRequestTime.current = Date.now();
    return fetch(url, {
      headers: { "Accept-Language": "en" },
    });
  }, []);

  const searchAddress = useCallback(
    async (query: string): Promise<GeocodingResult[]> => {
      if (!query || query.length < 3) return [];
      try {
        const params = new URLSearchParams({
          q: query,
          format: "json",
          addressdetails: "1",
          limit: "5",
          countrycodes: "gh",
          viewbox: "-0.6,5.3,0.3,5.9",
          bounded: "0",
        });
        const res = await throttledFetch(`${NOMINATIM_BASE}/search?${params}`);
        if (!res.ok) return [];
        const data: NominatimResult[] = await res.json();
        return data.map((r) => ({
          address: r.display_name,
          latitude: parseFloat(r.lat),
          longitude: parseFloat(r.lon),
        }));
      } catch {
        return [];
      }
    },
    [throttledFetch]
  );

  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<string> => {
      try {
        const params = new URLSearchParams({
          lat: lat.toString(),
          lon: lng.toString(),
          format: "json",
          addressdetails: "1",
        });
        const res = await throttledFetch(`${NOMINATIM_BASE}/reverse?${params}`);
        if (!res.ok) return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        const data = await res.json();
        return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      } catch {
        return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      }
    },
    [throttledFetch]
  );

  return { searchAddress, reverseGeocode };
}
