import { z } from 'zod';

export const geocodeQuerySchema = z.object({
  q: z.string().max(120).optional().default(''),
});

export const airQualityQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  city: z.string().max(120).optional(),
  country: z.string().max(80).optional(),
  admin1: z.string().max(80).optional(),
  demo: z.enum(['true', 'false']).optional(),
});
