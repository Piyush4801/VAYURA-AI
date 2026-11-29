import { cacheService } from './cacheService.js';
import { classifyUsAqi, AqiClassification } from './aqiService.js';

export interface HourlyPoint {
  time: string;
  usAqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
}

export interface DailyPoint {
  date: string;
  maxUsAqi: number;
  minUsAqi: number;
  avgUsAqi: number;
  tempMaxC: number;
  tempMinC: number;
}

export interface AirQualityReport {
  isSimulated: boolean;
  simulationNotice?: string;
  isStale: boolean;
  staleSince?: string;
  location: {
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  };
  aqiStandard: 'US_AQI';
  aqiStandardLabel: string;
  classification: AqiClassification;
  current: {
    usAqi: number;
    pm25: number;
    pm10: number;
    co: number;
    no2: number;
    so2: number;
    o3: number;
    temperatureC: number;
    humidityPct: number;
    windSpeedKmh: number;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  source: string;
  lastUpdated: string;
}

const AQ_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function getAirQualityAndWeather(params: {
  latitude: number;
  longitude: number;
  name?: string;
  country?: string;
  admin1?: string;
}): Promise<AirQualityReport> {
  const lat = Number(params.latitude.toFixed(4));
  const lon = Number(params.longitude.toFixed(4));
  const cacheKey = `aq:${lat}:${lon}`;

  const cached = cacheService.get<AirQualityReport>(cacheKey);
  if (cached) {
    return {
      ...cached,
      location: {
        ...cached.location,
        name: params.name || cached.location.name,
        country: params.country || cached.location.country,
        admin1: params.admin1 || cached.location.admin1,
      },
    };
  }

  const aqUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  aqUrl.searchParams.set('latitude', String(lat));
  aqUrl.searchParams.set('longitude', String(lon));
  aqUrl.searchParams.set(
    'current',
    'us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone'
  );
  aqUrl.searchParams.set('hourly', 'us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone');
  aqUrl.searchParams.set('forecast_days', '5');
  aqUrl.searchParams.set('timezone', 'auto');

  const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
  weatherUrl.searchParams.set('latitude', String(lat));
  weatherUrl.searchParams.set('longitude', String(lon));
  weatherUrl.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m');
  weatherUrl.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,wind_speed_10m');
  weatherUrl.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min');
  weatherUrl.searchParams.set('forecast_days', '5');
  weatherUrl.searchParams.set('timezone', 'auto');

  try {
    const [aqRes, wRes] = await Promise.all([
      fetchWithTimeout(aqUrl.toString()),
      fetchWithTimeout(weatherUrl.toString()),
    ]);

    if (!aqRes.ok) {
      throw new Error(`Open-Meteo Air Quality API error: ${aqRes.status}`);
    }
    if (!wRes.ok) {
      throw new Error(`Open-Meteo Weather API error: ${wRes.status}`);
    }

    const aqData = (await aqRes.json()) as {
      current?: Record<string, number | string>;
      hourly?: {
        time: string[];
        us_aqi: Array<number | null>;
        pm2_5: Array<number | null>;
        pm10: Array<number | null>;
        nitrogen_dioxide: Array<number | null>;
        ozone: Array<number | null>;
      };
    };

    const wData = (await wRes.json()) as {
      current?: Record<string, number | string>;
      hourly?: {
        time: string[];
        temperature_2m: Array<number | null>;
        relative_humidity_2m: Array<number | null>;
        wind_speed_10m: Array<number | null>;
      };
      daily?: {
        time: string[];
        temperature_2m_max: Array<number | null>;
        temperature_2m_min: Array<number | null>;
      };
    };

    const currentAq = aqData.current || {};
    const currentW = wData.current || {};

    const usAqi = Number(currentAq.us_aqi ?? 0);
    const hourlyTimes = aqData.hourly?.time || [];
    const nowMs = Date.now();

    const hourly: HourlyPoint[] = [];
    const dailyMap = new Map<
      string,
      { aqis: number[]; tempMax?: number; tempMin?: number }
    >();

    for (let i = 0; i < hourlyTimes.length; i++) {
      const tStr = hourlyTimes[i];
      const aqiVal = Number(aqData.hourly?.us_aqi?.[i] ?? 0);
      const dateKey = tStr.slice(0, 10);

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, { aqis: [] });
      }
      dailyMap.get(dateKey)!.aqis.push(aqiVal);

      // Keep upcoming 24 hours for the hourly chart
      const tMs = Date.parse(tStr);
      if (!Number.isNaN(tMs) && tMs >= nowMs - 3600 * 1000 && hourly.length < 24) {
        hourly.push({
          time: tStr,
          usAqi: Math.round(aqiVal),
          pm25: Number((aqData.hourly?.pm2_5?.[i] ?? 0).toFixed(1)),
          pm10: Number((aqData.hourly?.pm10?.[i] ?? 0).toFixed(1)),
          no2: Number((aqData.hourly?.nitrogen_dioxide?.[i] ?? 0).toFixed(1)),
          o3: Number((aqData.hourly?.ozone?.[i] ?? 0).toFixed(1)),
          temperatureC: Number((wData.hourly?.temperature_2m?.[i] ?? 0).toFixed(1)),
          humidityPct: Math.round(Number(wData.hourly?.relative_humidity_2m?.[i] ?? 0)),
          windSpeedKmh: Number((wData.hourly?.wind_speed_10m?.[i] ?? 0).toFixed(1)),
        });
      }
    }

    const dailyTimes = wData.daily?.time || Array.from(dailyMap.keys());
    const daily: DailyPoint[] = dailyTimes.slice(0, 5).map((dateStr, idx) => {
      const bucket = dailyMap.get(dateStr);
      const aqis = bucket?.aqis.length ? bucket.aqis : [usAqi];
      const maxUsAqi = Math.round(Math.max(...aqis));
      const minUsAqi = Math.round(Math.min(...aqis));
      const avgUsAqi = Math.round(aqis.reduce((a, b) => a + b, 0) / aqis.length);
      return {
        date: dateStr,
        maxUsAqi,
        minUsAqi,
        avgUsAqi,
        tempMaxC: Number((wData.daily?.temperature_2m_max?.[idx] ?? 0).toFixed(1)),
        tempMinC: Number((wData.daily?.temperature_2m_min?.[idx] ?? 0).toFixed(1)),
      };
    });

    const report: AirQualityReport = {
      isSimulated: false,
      isStale: false,
      location: {
        name: params.name || `${lat}, ${lon}`,
        country: params.country,
        admin1: params.admin1,
        latitude: lat,
        longitude: lon,
      },
      aqiStandard: 'US_AQI',
      aqiStandardLabel: 'US EPA AQI',
      classification: classifyUsAqi(usAqi),
      current: {
        usAqi: Math.round(usAqi),
        pm25: Number(Number(currentAq.pm2_5 ?? 0).toFixed(1)),
        pm10: Number(Number(currentAq.pm10 ?? 0).toFixed(1)),
        co: Number(Number(currentAq.carbon_monoxide ?? 0).toFixed(1)),
        no2: Number(Number(currentAq.nitrogen_dioxide ?? 0).toFixed(1)),
        so2: Number(Number(currentAq.sulphur_dioxide ?? 0).toFixed(1)),
        o3: Number(Number(currentAq.ozone ?? 0).toFixed(1)),
        temperatureC: Number(Number(currentW.temperature_2m ?? 0).toFixed(1)),
        humidityPct: Math.round(Number(currentW.relative_humidity_2m ?? 0)),
        windSpeedKmh: Number(Number(currentW.wind_speed_10m ?? 0).toFixed(1)),
      },
      hourly,
      daily,
      source: 'Open-Meteo Air Quality & Weather API (US EPA AQI)',
      lastUpdated: String(currentAq.time || new Date().toISOString()),
    };

    cacheService.set(cacheKey, report, AQ_CACHE_TTL_MS);
    return report;
  } catch (err) {
    const stale = cacheService.getStale<AirQualityReport>(cacheKey);
    if (stale) {
      return {
        ...stale.value,
        isStale: true,
        staleSince: new Date(stale.createdAt).toISOString(),
      };
    }
    throw err;
  }
}
