export type PageId =
  | 'landing'
  | 'overview'
  | 'assistant'
  | 'planner'
  | 'indoor'
  | 'eco'
  | 'simulator'
  | 'map'
  | 'impact'
  | 'settings';

export type LanguageCode = 'en' | 'hi' | 'hinglish';

export type AqiCategoryKey =
  | 'good'
  | 'moderate'
  | 'unhealthy_sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous';

export interface AqiClassification {
  standard: 'US_AQI';
  standardLabel: string;
  aqi: number;
  categoryKey: AqiCategoryKey;
  categoryLabel: string;
  colorHex: string;
  badgeText: string;
  guidanceSummary: string;
  outdoorExerciseAllowed: boolean;
}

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

export interface GeocodedLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  group: 'adult' | 'child' | 'elderly';
  respiratorySensitivity: boolean;
  notes?: string;
}

export interface DayPlanItem {
  id: string;
  period:
    | 'morning_routine'
    | 'exercise'
    | 'commute'
    | 'outdoor_window'
    | 'indoor_alternative'
    | 'ventilation'
    | 'evening';
  title: string;
  suggestedTime: string;
  recommendedAction: string;
  relevantAqiInfo: string;
  explanation: string;
  expectedBenefit: string;
  fallbackIfWorsens: string;
}

export interface DayPlanResponse {
  plan: {
    summary: string;
    cautionNote: string;
    items: DayPlanItem[];
  };
  provider: 'gemini' | 'fallback';
}

export interface IndoorGuideResponse {
  guide: {
    summary: string;
    riskFactorsNote: string;
    categories: Array<{
      category: string;
      title: string;
      priority: 'high' | 'medium' | 'low';
      actions: Array<{
        action: string;
        whyItMatters: string;
        costLevel: 'free' | 'low_cost' | 'equipment';
      }>;
    }>;
  };
  provider: 'gemini' | 'fallback';
}

export interface EcoAlternativeItem {
  id: string;
  currentHabit: string;
  suggestedAlternative: string;
  convenience: 'high' | 'medium' | 'low';
  costImplication: string;
  environmentalBenefit: string;
  practicalFeasibility: string;
  explanation: string;
  aqiSuitabilityNote: string;
}

export interface EcoAlternativesResponse {
  data: {
    summary: string;
    alternatives: EcoAlternativeItem[];
  };
  provider: 'gemini' | 'fallback';
}

export type TransportMode =
  | 'car_solo'
  | 'carpool'
  | 'two_wheeler'
  | 'public_bus'
  | 'metro_rail'
  | 'electric_car'
  | 'cycling'
  | 'walking'
  | 'work_from_home';

export interface ImpactSimulationResponse {
  simulation: {
    input: {
      dailyDistanceKm: number;
      commuteDaysPerWeek: number;
      baselineMode: TransportMode;
      alternativeMode: TransportMode;
      carpoolOccupancy: number;
      avoidedTripsPerWeek: number;
    };
    baseline: {
      mode: TransportMode;
      label: string;
      weeklyCo2Kg: number;
      monthlyCo2Kg: number;
      weeklyPm25Grams: number;
      weeklyNoxGrams: number;
      weeklyCostInr: number;
    };
    alternative: {
      mode: TransportMode;
      label: string;
      weeklyCo2Kg: number;
      monthlyCo2Kg: number;
      weeklyPm25Grams: number;
      weeklyNoxGrams: number;
      weeklyCostInr: number;
    };
    savings: {
      weeklyCo2Kg: number;
      monthlyCo2Kg: number;
      weeklyPm25Grams: number;
      weeklyNoxGrams: number;
      weeklyCostInr: number;
      percentCo2Reduction: number;
    };
    methodology: {
      sources: string[];
      disclaimer: string;
    };
  };
  explanation: string | null;
  provider: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  provider?: 'gemini' | 'fallback';
}

export interface HabitImpactState {
  completedPlanIds: string[];
  adoptedEcoIds: string[];
  completedActionsCount: number;
  estimatedCo2SavedKg: number;
  weeklyStreakDays: number;
  history: Array<{
    date: string;
    label: string;
    points: number;
  }>;
}
