import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`VAYURA AI server running on http://localhost:${env.port}`);
  console.log(
    `Gemini AI: ${env.geminiApiKey ? `configured (${env.geminiModel})` : 'not configured (deterministic fallback active)'}`
  );
});
