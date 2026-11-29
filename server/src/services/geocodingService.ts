import { cacheService } from './cacheService.js';

export interface GeocodedLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

const GEOCODE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const POPULAR_CITIES: GeocodedLocation[] = [
  { id: 1273294, name: 'New Delhi', latitude: 28.6139, longitude: 77.209, country: 'India', admin1: 'Delhi' },
  { id: 1275339, name: 'Mumbai', latitude: 19.076, longitude: 72.8777, country: 'India', admin1: 'Maharashtra' },
  { id: 1277333, name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946, country: 'India', admin1: 'Karnataka' },
  { id: 1275004, name: 'Kolkata', latitude: 22.5726, longitude: 88.3639, country: 'India', admin1: 'West Bengal' },
  { id: 1264527, name: 'Chennai', latitude: 13.0827, longitude: 80.2707, country: 'India', admin1: 'Tamil Nadu' },
  { id: 1269843, name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, country: 'India', admin1: 'Telangana' },
  { id: 1259229, name: 'Pune', latitude: 18.5204, longitude: 73.8567, country: 'India', admin1: 'Maharashtra' },
  { id: 1264733, name: 'Lucknow', latitude: 26.8467, longitude: 80.9462, country: 'India', admin1: 'Uttar Pradesh' },
  { id: 1267995, name: 'Kanpur', latitude: 26.4499, longitude: 80.3319, country: 'India', admin1: 'Uttar Pradesh' },
  { id: 1279233, name: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714, country: 'India', admin1: 'Gujarat' },
  { id: 1269515, name: 'Jaipur', latitude: 26.9124, longitude: 75.7873, country: 'India', admin1: 'Rajasthan' },
  { id: 2643743, name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', admin1: 'England' },
];

export async function searchLocations(query: string): Promise<{
  results: GeocodedLocation[];
  source: string;
}> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: POPULAR_CITIES.slice(0, 8), source: 'curated-default' };
  }

  const cacheKey = `geocode:${trimmed.toLowerCase()}`;
  const cached = cacheService.get<GeocodedLocation[]>(cacheKey);
  if (cached) {
    return { results: cached, source: 'Open-Meteo Geocoding API (cached)' };
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Geocoding API responded with ${res.status}`);
    }
    const data = (await res.json()) as {
      results?: Array<{
        id: number;
        name: string;
        latitude: number;
        longitude: number;
        country?: string;
        admin1?: string;
      }>;
    };

    const mapped: GeocodedLocation[] = (data.results || []).map((r) => ({
      id: r.id,
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country || 'Unknown',
      admin1: r.admin1,
    }));

    cacheService.set(cacheKey, mapped, GEOCODE_TTL_MS);
    return { results: mapped, source: 'Open-Meteo Geocoding API' };
  } finally {
    clearTimeout(timer);
  }
}
