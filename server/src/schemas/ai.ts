import { z } from 'zod';

export const languageSchema = z.enum(['en', 'hi', 'hinglish']).default('en');

export const familyMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(60),
  group: z.enum(['adult', 'child', 'elderly']),
  respiratorySensitivity: z.boolean().default(false),
  notes: z.string().max(200).optional(),
});

export const environmentalContextSchema = z.object({
  city: z.string().max(120),
  aqiStandard: z.string().default('US_AQI'),
  aqiStandardLabel: z.string().default('US EPA AQI'),
  usAqi: z.number().min(0).max(1000),
  category: z.string(),
  pm25: z.number().min(0),
  pm10: z.number().min(0),
  no2: z.number().min(0).optional(),
  o3: z.number().min(0).optional(),
  temperatureC: z.number().optional(),
  humidityPct: z.number().optional(),
  windSpeedKmh: z.number().optional(),
  isSimulated: z.boolean().optional().default(false),
  hourlySummary: z
    .array(
      z.object({
        time: z.string(),
        usAqi: z.number(),
        pm25: z.number(),
      })
    )
    .max(24)
    .optional(),
});

export const chatRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  language: languageSchema,
  environment: environmentalContextSchema,
  familyProfiles: z.array(familyMemberSchema).max(12).optional().default([]),
  preferences: z
    .object({
      commuteMode: z.string().optional(),
      exercisePreference: z.string().optional(),
      budgetLevel: z.enum(['low', 'medium', 'flexible']).optional(),
    })
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(12000),
      })
    )
    .max(12)
    .optional()
    .default([]),
});

export const dayPlanRequestSchema = z.object({
  language: languageSchema,
  environment: environmentalContextSchema,
  familyProfiles: z.array(familyMemberSchema).max(12).optional().default([]),
  schedule: z.object({
    wakeUpTime: z.string().default('06:30'),
    workStartTime: z.string().default('09:30'),
    workEndTime: z.string().default('18:00'),
    commuteMode: z.string().default('car_solo'),
    exercisePreference: z.string().default('morning_walk'),
    lifestyleNotes: z.string().max(300).optional(),
  }),
});

export const dayPlanItemSchema = z.object({
  id: z.string(),
  period: z.enum([
    'morning_routine',
    'exercise',
    'commute',
    'outdoor_window',
    'indoor_alternative',
    'ventilation',
    'evening',
  ]),
  title: z.string(),
  suggestedTime: z.string(),
  recommendedAction: z.string(),
  relevantAqiInfo: z.string(),
  explanation: z.string(),
  expectedBenefit: z.string(),
  fallbackIfWorsens: z.string(),
});

export const dayPlanResponseSchema = z.object({
  summary: z.string(),
  cautionNote: z.string(),
  items: z.array(dayPlanItemSchema).min(4).max(8),
});

export const indoorGuideRequestSchema = z.object({
  language: languageSchema,
  environment: environmentalContextSchema,
  questionnaire: z.object({
    cookingFuel: z.enum(['gas', 'electricity', 'mixed']),
    hasExhaustFan: z.boolean(),
    hasAirPurifier: z.boolean(),
    usesIncenseOrCandles: z.boolean(),
    indoorSmoking: z.boolean(),
    windowsFrequentlyOpened: z.boolean(),
    nearBusyRoad: z.boolean(),
  }),
});

export const indoorCategorySchema = z.object({
  category: z.enum([
    'living_room',
    'bedroom',
    'kitchen',
    'home_ventilation',
    'cleaning_habits',
    'cooking_habits',
  ]),
  title: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
  actions: z.array(
    z.object({
      action: z.string(),
      whyItMatters: z.string(),
      costLevel: z.enum(['free', 'low_cost', 'equipment']),
    })
  ),
});

export const indoorGuideResponseSchema = z.object({
  summary: z.string(),
  riskFactorsNote: z.string(),
  categories: z.array(indoorCategorySchema).min(4).max(6),
});

export const ecoAlternativesRequestSchema = z.object({
  language: languageSchema,
  environment: environmentalContextSchema,
  lifestyle: z.object({
    primaryCommute: z.string(),
    dailyDistanceKm: z.number().min(0).max(200),
    budgetLevel: z.enum(['low', 'medium', 'flexible']),
    cityAccessibility: z.enum(['metro_available', 'bus_available', 'limited_transit']),
  }),
});

export const ecoAlternativeItemSchema = z.object({
  id: z.string(),
  currentHabit: z.string(),
  suggestedAlternative: z.string(),
  convenience: z.enum(['high', 'medium', 'low']),
  costImplication: z.string(),
  environmentalBenefit: z.string(),
  practicalFeasibility: z.string(),
  explanation: z.string(),
  aqiSuitabilityNote: z.string(),
});

export const ecoAlternativesResponseSchema = z.object({
  summary: z.string(),
  alternatives: z.array(ecoAlternativeItemSchema).min(3).max(6),
});
