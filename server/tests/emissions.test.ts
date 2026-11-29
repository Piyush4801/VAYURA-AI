import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateEmissionsImpact } from '../src/services/emissionsService.js';

test('simulateEmissionsImpact calculates deterministic savings from car_solo to metro_rail', () => {
  const res = simulateEmissionsImpact({
    dailyDistanceKm: 20,
    commuteDaysPerWeek: 5,
    baselineMode: 'car_solo',
    alternativeMode: 'metro_rail',
    carpoolOccupancy: 3,
    avoidedTripsPerWeek: 0,
  });

  // 100 km/week * 0.171 = 17.1 kg CO2e; metro 100 * 0.035 = 3.5 kg CO2e; savings = 13.6 kg
  assert.equal(res.baseline.weeklyCo2Kg, 17.1);
  assert.equal(res.alternative.weeklyCo2Kg, 3.5);
  assert.equal(res.savings.weeklyCo2Kg, 13.6);
  assert.ok(res.savings.weeklyPm25Grams > 0);
  assert.ok(res.savings.weeklyNoxGrams > 0);
});

test('simulateEmissionsImpact scales carpool emissions by occupancy', () => {
  const res = simulateEmissionsImpact({
    dailyDistanceKm: 10,
    commuteDaysPerWeek: 5,
    baselineMode: 'car_solo',
    alternativeMode: 'carpool',
    carpoolOccupancy: 5,
    avoidedTripsPerWeek: 0,
  });

  // 50 km * 0.171 = 8.55; carpool / 5 = 1.71
  assert.equal(res.baseline.weeklyCo2Kg, 8.55);
  assert.equal(res.alternative.weeklyCo2Kg, 1.71);
  assert.equal(res.savings.percentCo2Reduction, 80);
});
