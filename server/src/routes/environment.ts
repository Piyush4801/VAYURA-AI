import { Router } from 'express';
import { validateQuery } from '../middleware/validate.js';
import { airQualityQuerySchema, geocodeQuerySchema } from '../schemas/environment.js';
import { searchLocations } from '../services/geocodingService.js';
import { getAirQualityAndWeather } from '../services/airQualityService.js';
import { getSimulatedDelhiWinterSmogData } from '../data/demoScenario.js';
import { HttpError } from '../middleware/errorHandler.js';

export const environmentRouter = Router();

environmentRouter.get('/geocode', validateQuery(geocodeQuerySchema), async (req, res, next) => {
  try {
    const { q } = res.locals.validatedQuery as { q: string };
    const data = await searchLocations(q);
    res.json(data);
  } catch (err) {
    next(
      new HttpError(
        502,
        'GEOCODING_UPSTREAM_ERROR',
        'Unable to reach Open-Meteo Geocoding API. You can select a major city or switch to Demo Mode.',
        err instanceof Error ? err.message : undefined
      )
    );
  }
});

environmentRouter.get(
  '/air-quality',
  validateQuery(airQualityQuerySchema),
  async (_req, res, next) => {
    try {
      const q = res.locals.validatedQuery as {
        lat: number;
        lon: number;
        city?: string;
        country?: string;
        admin1?: string;
        demo?: 'true' | 'false';
      };

      if (q.demo === 'true') {
        res.json(getSimulatedDelhiWinterSmogData());
        return;
      }

      const report = await getAirQualityAndWeather({
        latitude: q.lat,
        longitude: q.lon,
        name: q.city,
        country: q.country,
        admin1: q.admin1,
      });

      res.json(report);
    } catch (err) {
      next(
        new HttpError(
          502,
          'AIR_QUALITY_UPSTREAM_ERROR',
          'Unable to fetch live air quality data from Open-Meteo. Try again or enable Demo Mode.',
          err instanceof Error ? err.message : undefined
        )
      );
    }
  }
);

environmentRouter.get(
  '/forecast',
  validateQuery(airQualityQuerySchema),
  async (_req, res, next) => {
    try {
      const q = res.locals.validatedQuery as {
        lat: number;
        lon: number;
        city?: string;
        demo?: 'true' | 'false';
      };

      if (q.demo === 'true') {
        const sim = getSimulatedDelhiWinterSmogData();
        res.json({
          isSimulated: true,
          aqiStandard: sim.aqiStandard,
          aqiStandardLabel: sim.aqiStandardLabel,
          hourly: sim.hourly,
          daily: sim.daily,
          source: sim.source,
        });
        return;
      }

      const report = await getAirQualityAndWeather({
        latitude: q.lat,
        longitude: q.lon,
        name: q.city,
      });

      res.json({
        isSimulated: false,
        isStale: report.isStale,
        aqiStandard: report.aqiStandard,
        aqiStandardLabel: report.aqiStandardLabel,
        hourly: report.hourly,
        daily: report.daily,
        source: report.source,
      });
    } catch (err) {
      next(
        new HttpError(
          502,
          'FORECAST_UPSTREAM_ERROR',
          'Unable to fetch air quality forecast from Open-Meteo.',
          err instanceof Error ? err.message : undefined
        )
      );
    }
  }
);
