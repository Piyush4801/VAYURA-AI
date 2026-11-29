import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { simulateImpactRequestSchema } from '../schemas/impact.js';
import { simulateEmissionsImpact } from '../services/emissionsService.js';
import { generateImpactExplanation } from '../services/geminiService.js';
import { EMISSION_FACTORS, EMISSION_METHODOLOGY_META } from '../config/emissionFactors.js';

export const impactRouter = Router();

impactRouter.get('/factors', (_req, res) => {
  res.json({
    factors: Object.values(EMISSION_FACTORS),
    methodology: EMISSION_METHODOLOGY_META,
  });
});

impactRouter.post(
  '/simulate',
  validateBody(simulateImpactRequestSchema),
  async (req, res, next) => {
    try {
      const {
        dailyDistanceKm,
        commuteDaysPerWeek,
        baselineMode,
        alternativeMode,
        carpoolOccupancy,
        avoidedTripsPerWeek,
        language,
        environment,
        includeAiExplanation,
      } = req.body;

      const simulation = simulateEmissionsImpact({
        dailyDistanceKm,
        commuteDaysPerWeek,
        baselineMode,
        alternativeMode,
        carpoolOccupancy,
        avoidedTripsPerWeek,
      });

      let aiExplanation: { explanation: string; provider: 'gemini' | 'fallback' } | null = null;
      if (includeAiExplanation) {
        aiExplanation = await generateImpactExplanation(
          simulation,
          language,
          environment?.city
        );
      }

      res.json({
        simulation,
        explanation: aiExplanation?.explanation ?? null,
        provider: aiExplanation?.provider ?? 'deterministic',
      });
    } catch (err) {
      next(err);
    }
  }
);
