import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dayPlanResponseSchema,
  indoorGuideResponseSchema,
  ecoAlternativesResponseSchema,
} from '../src/schemas/ai.js';

test('dayPlanResponseSchema validates valid structured plan and rejects malformed output', () => {
  const valid = dayPlanResponseSchema.safeParse({
    summary: 'Plan summary',
    cautionNote: 'Disclaimer',
    items: [1, 2, 3, 4].map((n) => ({
      id: `p-${n}`,
      period: 'morning_routine',
      title: 'Morning',
      suggestedTime: '07:00',
      recommendedAction: 'Stay indoors',
      relevantAqiInfo: 'US AQI 200',
      explanation: 'High PM2.5',
      expectedBenefit: 'Lower exposure',
      fallbackIfWorsens: 'Use purifier',
    })),
  });
  assert.equal(valid.success, true);

  const invalid = dayPlanResponseSchema.safeParse({ summary: 'Only summary' });
  assert.equal(invalid.success, false);
});

test('indoorGuideResponseSchema and ecoAlternativesResponseSchema reject empty arrays', () => {
  assert.equal(
    indoorGuideResponseSchema.safeParse({
      summary: 's',
      riskFactorsNote: 'n',
      categories: [],
    }).success,
    false
  );
  assert.equal(
    ecoAlternativesResponseSchema.safeParse({
      summary: 's',
      alternatives: [],
    }).success,
    false
  );
});
