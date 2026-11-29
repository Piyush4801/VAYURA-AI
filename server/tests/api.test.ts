import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

let server: http.Server;
let baseUrl: string;

test.before(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('GET /api/health returns ok status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { status: string };
  assert.equal(body.status, 'ok');
});

test('GET /api/air-quality with demo=true returns clearly labeled simulated data', async () => {
  const res = await fetch(`${baseUrl}/api/air-quality?lat=28.6139&lon=77.209&demo=true`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { isSimulated: boolean; aqiStandard: string };
  assert.equal(body.isSimulated, true);
  assert.equal(body.aqiStandard, 'US_AQI');
});

test('GET /api/air-quality rejects invalid coordinates with 400', async () => {
  const res = await fetch(`${baseUrl}/api/air-quality?lat=999&lon=77.209`);
  assert.equal(res.status, 400);
});

test('POST /api/impact/simulate returns deterministic comparison', async () => {
  const res = await fetch(`${baseUrl}/api/impact/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dailyDistanceKm: 20,
      commuteDaysPerWeek: 5,
      baselineMode: 'car_solo',
      alternativeMode: 'metro_rail',
      carpoolOccupancy: 3,
      avoidedTripsPerWeek: 0,
      includeAiExplanation: false,
    }),
  });
  assert.equal(res.status, 200);
  const body = (await res.json()) as {
    simulation: { savings: { weeklyCo2Kg: number } };
  };
  assert.equal(body.simulation.savings.weeklyCo2Kg, 13.6);
});

test('POST /api/ai/day-plan and /api/ai/chat work with deterministic fallback', async () => {
  const envCtx = {
    city: 'New Delhi',
    aqiStandard: 'US_AQI',
    aqiStandardLabel: 'US EPA AQI',
    usAqi: 240,
    category: 'Very Unhealthy',
    pm25: 170,
    pm10: 250,
    isSimulated: true,
  };

  const planRes = await fetch(`${baseUrl}/api/ai/day-plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: 'en',
      environment: envCtx,
      schedule: {
        wakeUpTime: '06:30',
        workStartTime: '09:30',
        workEndTime: '18:00',
        commuteMode: 'car_solo',
        exercisePreference: 'morning_walk',
      },
    }),
  });
  assert.equal(planRes.status, 200);
  const planBody = (await planRes.json()) as { plan: { items: unknown[] } };
  assert.ok(planBody.plan.items.length >= 4);

  const chatRes = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Is it safe for a morning walk?',
      language: 'hinglish',
      environment: envCtx,
    }),
  });
  assert.equal(chatRes.status, 200);
  const chatBody = (await chatRes.json()) as { reply: string };
  assert.ok(chatBody.reply.length > 20);
});
