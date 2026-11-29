import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import {
  chatRequestSchema,
  dayPlanRequestSchema,
  ecoAlternativesRequestSchema,
  indoorGuideRequestSchema,
} from '../schemas/ai.js';
import {
  generateAssistantChat,
  generateDayPlan,
  generateEcoAlternatives,
  generateIndoorGuide,
} from '../services/geminiService.js';

export const aiRouter = Router();

aiRouter.use(aiRateLimiter);

aiRouter.post('/chat', validateBody(chatRequestSchema), async (req, res, next) => {
  try {
    const result = await generateAssistantChat(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/day-plan', validateBody(dayPlanRequestSchema), async (req, res, next) => {
  try {
    const result = await generateDayPlan(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/indoor-guide', validateBody(indoorGuideRequestSchema), async (req, res, next) => {
  try {
    const result = await generateIndoorGuide(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

aiRouter.post(
  '/eco-alternatives',
  validateBody(ecoAlternativesRequestSchema),
  async (req, res, next) => {
    try {
      const result = await generateEcoAlternatives(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
