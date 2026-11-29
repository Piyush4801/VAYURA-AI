/**
 * US EPA AQI Classification Standard (0 - 500+)
 * Explicitly labeled as US AQI to avoid mixing with European EAQI or Indian NAQI thresholds.
 */

export type AqiCategoryKey =
  | 'good'
  | 'moderate'
  | 'unhealthy_sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous';

export interface AqiClassification {
  standard: 'US_AQI';
  standardLabel: string;
  aqi: number;
  categoryKey: AqiCategoryKey;
  categoryLabel: string;
  colorHex: string;
  badgeText: string;
  guidanceSummary: string;
  outdoorExerciseAllowed: boolean;
}

export function classifyUsAqi(rawAqi: number | null | undefined): AqiClassification {
  const aqi = Math.max(0, Math.round(rawAqi ?? 0));

  if (aqi <= 50) {
    return {
      standard: 'US_AQI',
      standardLabel: 'US EPA AQI',
      aqi,
      categoryKey: 'good',
      categoryLabel: 'Good',
      colorHex: '#10B981',
      badgeText: 'Good (0–50)',
      guidanceSummary: 'Air quality is satisfactory. Normal outdoor activities are generally suitable.',
      outdoorExerciseAllowed: true,
    };
  }
  if (aqi <= 100) {
    return {
      standard: 'US_AQI',
      standardLabel: 'US EPA AQI',
      aqi,
      categoryKey: 'moderate',
      categoryLabel: 'Moderate',
      colorHex: '#EAB308',
      badgeText: 'Moderate (51–100)',
      guidanceSummary:
        'Acceptable air quality, though unusually sensitive individuals should monitor symptoms during prolonged outdoor exertion.',
      outdoorExerciseAllowed: true,
    };
  }
  if (aqi <= 150) {
    return {
      standard: 'US_AQI',
      standardLabel: 'US EPA AQI',
      aqi,
      categoryKey: 'unhealthy_sensitive',
      categoryLabel: 'Unhealthy for Sensitive Groups',
      colorHex: '#F97316',
      badgeText: 'USG (101–150)',
      guidanceSummary:
        'Children, older adults, and people with respiratory sensitivities should reduce prolonged or heavy outdoor exertion.',
      outdoorExerciseAllowed: true,
    };
  }
  if (aqi <= 200) {
    return {
      standard: 'US_AQI',
      standardLabel: 'US EPA AQI',
      aqi,
      categoryKey: 'unhealthy',
      categoryLabel: 'Unhealthy',
      colorHex: '#EF4444',
      badgeText: 'Unhealthy (151–200)',
      guidanceSummary:
        'Everyone may begin to experience effects; shift strenuous exercise indoors and limit prolonged outdoor exposure.',
      outdoorExerciseAllowed: false,
    };
  }
  if (aqi <= 300) {
    return {
      standard: 'US_AQI',
      standardLabel: 'US EPA AQI',
      aqi,
      categoryKey: 'very_unhealthy',
      categoryLabel: 'Very Unhealthy',
      colorHex: '#8B5CF6',
      badgeText: 'Very Unhealthy (201–300)',
      guidanceSummary:
        'Health alert: avoid prolonged outdoor exertion. Keep windows closed during peak smog and use indoor filtration if available.',
      outdoorExerciseAllowed: false,
    };
  }

  return {
    standard: 'US_AQI',
    standardLabel: 'US EPA AQI',
    aqi,
    categoryKey: 'hazardous',
    categoryLabel: 'Hazardous',
    colorHex: '#7F1D1D',
    badgeText: 'Hazardous (301+)',
    guidanceSummary:
      'Severe air pollution episode. Stay indoors as much as possible, seal drafts, avoid indoor combustion, and wear a well-fitted N95/KN95 mask if travel is unavoidable.',
    outdoorExerciseAllowed: false,
  };
}
