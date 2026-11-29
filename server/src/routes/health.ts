import { Router } from 'express';
import { env } from '../config/env.js';
import { cacheService } from '../services/cacheService.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'VAYURA AI API',
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(env.geminiApiKey),
    geminiModel: env.geminiModel,
    cache: cacheService.stats(),
  });
});
