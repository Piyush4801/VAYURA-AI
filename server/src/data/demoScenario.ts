import { classifyUsAqi } from '../services/aqiService.js';

/**
 * Explicitly labeled SIMULATED demonstration scenario:
 * Represents a family in New Delhi experiencing severe winter smog.
 * Never presented as live real-time observations.
 */
export function getSimulatedDelhiWinterSmogData() {
  const now = new Date();
  const hourly = Array.from({ length: 24 }, (_, idx) => {
    const t = new Date(now.getTime() + idx * 3600 * 1000);
    const hour = t.getHours();
    // Typical winter inversion pattern: worse in early morning & late evening, slightly lower mid-afternoon
    const diurnalFactor = hour >= 12 && hour <= 16 ? 0.78 : hour >= 6 && hour <= 9 ? 1.12 : 1.0;
    const usAqi = Math.round(285 * diurnalFactor);
    return {
      time: t.toISOString(),
      usAqi,
      pm25: Number((195 * diurnalFactor).toFixed(1)),
      pm10: Number((290 * diurnalFactor).toFixed(1)),
      no2: Number((68 * diurnalFactor).toFixed(1)),
      o3: Number((34 * (hour >= 12 && hour <= 16 ? 1.4 : 0.8)).toFixed(1)),
      temperatureC: Number((13 + (hour >= 12 && hour <= 16 ? 7 : -2)).toFixed(1)),
      humidityPct: hour >= 12 && hour <= 16 ? 52 : 78,
      windSpeedKmh: hour >= 12 && hour <= 16 ? 8.5 : 3.2,
    };
  });

  const daily = Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 86400 * 1000);
    const maxAqi = 310 - idx * 12;
    const minAqi = 215 - idx * 10;
    return {
      date: d.toISOString().slice(0, 10),
      maxUsAqi: maxAqi,
      minUsAqi: minAqi,
      avgUsAqi: Math.round((maxAqi + minAqi) / 2),
      tempMaxC: 21 + idx * 0.4,
      tempMinC: 9 + idx * 0.3,
    };
  });

  const currentAqi = 285;
  return {
    isSimulated: true,
    simulationNotice:
      'SIMULATED DEMO DATA: Severe winter smog scenario for New Delhi. Not a live sensor observation.',
    isStale: false,
    location: {
      name: 'New Delhi (Demo Scenario)',
      country: 'India',
      admin1: 'Delhi',
      latitude: 28.6139,
      longitude: 77.209,
    },
    aqiStandard: 'US_AQI' as const,
    aqiStandardLabel: 'US EPA AQI',
    classification: classifyUsAqi(currentAqi),
    current: {
      usAqi: currentAqi,
      pm25: 195.4,
      pm10: 288.2,
      co: 1850,
      no2: 68.5,
      so2: 21.4,
      o3: 32.0,
      temperatureC: 12.4,
      humidityPct: 79,
      windSpeedKmh: 3.4,
    },
    hourly,
    daily,
    source: 'VAYURA AI Simulated Winter Smog Scenario',
    lastUpdated: now.toISOString(),
  };
}
