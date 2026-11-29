import { z } from 'zod';
import { languageSchema, environmentalContextSchema } from './ai.js';

export const transportModeSchema = z.enum([
  'car_solo',
  'carpool',
  'two_wheeler',
  'public_bus',
  'metro_rail',
  'electric_car',
  'cycling',
  'walking',
  'work_from_home',
]);

export const simulateImpactRequestSchema = z.object({
  dailyDistanceKm: z.number().min(0).max(300),
  commuteDaysPerWeek: z.number().int().min(1).max(7),
  baselineMode: transportModeSchema,
  alternativeMode: transportModeSchema,
  carpoolOccupancy: z.number().int().min(2).max(6).default(3),
  avoidedTripsPerWeek: z.number().int().min(0).max(7).default(0),
  language: languageSchema.optional().default('en'),
  environment: environmentalContextSchema.optional(),
  includeAiExplanation: z.boolean().optional().default(true),
});
