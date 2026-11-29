import {
  AirQualityReport,
  ChatMessage,
  DayPlanResponse,
  EcoAlternativesResponse,
  FamilyMember,
  GeocodedLocation,
  ImpactSimulationResponse,
  IndoorGuideResponse,
  LanguageCode,
  TransportMode,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const targetUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const res = await fetch(targetUrl, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export function buildEnvContext(report: AirQualityReport) {
  return {
    city: report.location.name,
    aqiStandard: report.aqiStandard,
    aqiStandardLabel: report.aqiStandardLabel,
    usAqi: report.current.usAqi,
    category: report.classification.categoryLabel,
    pm25: report.current.pm25,
    pm10: report.current.pm10,
    no2: report.current.no2,
    o3: report.current.o3,
    temperatureC: report.current.temperatureC,
    humidityPct: report.current.humidityPct,
    windSpeedKmh: report.current.windSpeedKmh,
    isSimulated: report.isSimulated,
    hourlySummary: report.hourly.slice(0, 12).map((h) => ({
      time: h.time,
      usAqi: h.usAqi,
      pm25: h.pm25,
    })),
  };
}

export const api = {
  health: () =>
    requestJson<{
      status: string;
      aiConfigured: boolean;
      geminiModel: string;
    }>('/api/health'),

  geocode: (q: string) =>
    requestJson<{ results: GeocodedLocation[]; source: string }>(
      `/api/geocode?q=${encodeURIComponent(q)}`
    ),

  airQuality: (loc: GeocodedLocation, demoMode: boolean) => {
    const params = new URLSearchParams({
      lat: String(loc.latitude),
      lon: String(loc.longitude),
      city: loc.name,
      demo: demoMode ? 'true' : 'false',
    });
    if (loc.country) params.set('country', loc.country);
    if (loc.admin1) params.set('admin1', loc.admin1);
    return requestJson<AirQualityReport>(`/api/air-quality?${params.toString()}`);
  },

  chat: (payload: {
    message: string;
    language: LanguageCode;
    report: AirQualityReport;
    familyProfiles: FamilyMember[];
    history: ChatMessage[];
  }) =>
    requestJson<{ reply: string; provider: 'gemini' | 'fallback'; model: string }>(
      '/api/ai/chat',
      {
        method: 'POST',
        body: JSON.stringify({
          message: payload.message,
          language: payload.language,
          environment: buildEnvContext(payload.report),
          familyProfiles: payload.familyProfiles,
          history: payload.history.slice(-8).map((m) => ({
            role: m.role,
            content: m.content.slice(0, 4000),
          })),
        }),
      }
    ),

  dayPlan: (payload: {
    language: LanguageCode;
    report: AirQualityReport;
    familyProfiles: FamilyMember[];
    schedule: {
      wakeUpTime: string;
      workStartTime: string;
      workEndTime: string;
      commuteMode: string;
      exercisePreference: string;
      lifestyleNotes?: string;
    };
  }) =>
    requestJson<DayPlanResponse>('/api/ai/day-plan', {
      method: 'POST',
      body: JSON.stringify({
        language: payload.language,
        environment: buildEnvContext(payload.report),
        familyProfiles: payload.familyProfiles,
        schedule: payload.schedule,
      }),
    }),

  indoorGuide: (payload: {
    language: LanguageCode;
    report: AirQualityReport;
    questionnaire: {
      cookingFuel: 'gas' | 'electricity' | 'mixed';
      hasExhaustFan: boolean;
      hasAirPurifier: boolean;
      usesIncenseOrCandles: boolean;
      indoorSmoking: boolean;
      windowsFrequentlyOpened: boolean;
      nearBusyRoad: boolean;
    };
  }) =>
    requestJson<IndoorGuideResponse>('/api/ai/indoor-guide', {
      method: 'POST',
      body: JSON.stringify({
        language: payload.language,
        environment: buildEnvContext(payload.report),
        questionnaire: payload.questionnaire,
      }),
    }),

  ecoAlternatives: (payload: {
    language: LanguageCode;
    report: AirQualityReport;
    lifestyle: {
      primaryCommute: string;
      dailyDistanceKm: number;
      budgetLevel: 'low' | 'medium' | 'flexible';
      cityAccessibility: 'metro_available' | 'bus_available' | 'limited_transit';
    };
  }) =>
    requestJson<EcoAlternativesResponse>('/api/ai/eco-alternatives', {
      method: 'POST',
      body: JSON.stringify({
        language: payload.language,
        environment: buildEnvContext(payload.report),
        lifestyle: payload.lifestyle,
      }),
    }),

  simulateImpact: (payload: {
    dailyDistanceKm: number;
    commuteDaysPerWeek: number;
    baselineMode: TransportMode;
    alternativeMode: TransportMode;
    carpoolOccupancy: number;
    avoidedTripsPerWeek: number;
    language: LanguageCode;
    report?: AirQualityReport | null;
  }) =>
    requestJson<ImpactSimulationResponse>('/api/impact/simulate', {
      method: 'POST',
      body: JSON.stringify({
        dailyDistanceKm: payload.dailyDistanceKm,
        commuteDaysPerWeek: payload.commuteDaysPerWeek,
        baselineMode: payload.baselineMode,
        alternativeMode: payload.alternativeMode,
        carpoolOccupancy: payload.carpoolOccupancy,
        avoidedTripsPerWeek: payload.avoidedTripsPerWeek,
        language: payload.language,
        environment: payload.report ? buildEnvContext(payload.report) : undefined,
        includeAiExplanation: true,
      }),
    }),
};
