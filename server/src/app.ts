import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { environmentRouter } from './routes/environment.js';
import { aiRouter } from './routes/ai.js';
import { impactRouter } from './routes/impact.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false, // Allows Leaflet OSM tiles & Google Fonts cleanly
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: true,
      credentials: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRateLimiter);

  app.use('/api/health', healthRouter);
  app.use('/api', environmentRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/impact', impactRouter);

  // Serve built frontend in production when client/dist exists
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        status: 'ok',
        service: 'VAYURA AI API',
        health: '/api/health',
      });
    });
  }

  app.use(errorHandler);
  return app;
}
