import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyUsAqi } from '../src/services/aqiService.js';

test('classifyUsAqi classifies all US EPA AQI bands accurately', () => {
  assert.equal(classifyUsAqi(25).categoryKey, 'good');
  assert.equal(classifyUsAqi(50).categoryKey, 'good');
  assert.equal(classifyUsAqi(75).categoryKey, 'moderate');
  assert.equal(classifyUsAqi(125).categoryKey, 'unhealthy_sensitive');
  assert.equal(classifyUsAqi(180).categoryKey, 'unhealthy');
  assert.equal(classifyUsAqi(250).categoryKey, 'very_unhealthy');
  assert.equal(classifyUsAqi(350).categoryKey, 'hazardous');
  assert.equal(classifyUsAqi(-10).aqi, 0);
  assert.equal(classifyUsAqi(200).standard, 'US_AQI');
});
