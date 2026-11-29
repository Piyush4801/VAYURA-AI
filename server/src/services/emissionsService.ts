import {
  EMISSION_FACTORS,
  EMISSION_METHODOLOGY_META,
  TransportMode,
} from '../config/emissionFactors.js';

export interface SimulationInput {
  dailyDistanceKm: number;
  commuteDaysPerWeek: number;
  baselineMode: TransportMode;
  alternativeMode: TransportMode;
  carpoolOccupancy: number;
  avoidedTripsPerWeek: number;
}

export interface ModeImpactSummary {
  mode: TransportMode;
  label: string;
  weeklyCo2Kg: number;
  monthlyCo2Kg: number;
  weeklyPm25Grams: number;
  weeklyNoxGrams: number;
  weeklyCostInr: number;
}

export interface SimulationResult {
  input: SimulationInput;
  baseline: ModeImpactSummary;
  alternative: ModeImpactSummary;
  savings: {
    weeklyCo2Kg: number;
    monthlyCo2Kg: number;
    weeklyPm25Grams: number;
    weeklyNoxGrams: number;
    weeklyCostInr: number;
    percentCo2Reduction: number;
  };
  methodology: typeof EMISSION_METHODOLOGY_META;
}

function computeModeImpact(
  mode: TransportMode,
  weeklyDistanceKm: number,
  carpoolOccupancy: number
): ModeImpactSummary {
  const factor = EMISSION_FACTORS[mode];
  const divisor = mode === 'carpool' ? Math.max(2, carpoolOccupancy) : 1;

  const weeklyCo2Kg = Number(((weeklyDistanceKm * factor.co2KgPerPkm) / divisor).toFixed(2));
  const monthlyCo2Kg = Number((weeklyCo2Kg * 4.33).toFixed(2));
  const weeklyPm25Grams = Number(((weeklyDistanceKm * factor.pm25GramsPerPkm) / divisor).toFixed(2));
  const weeklyNoxGrams = Number(((weeklyDistanceKm * factor.noxGramsPerPkm) / divisor).toFixed(2));
  const weeklyCostInr = Math.round((weeklyDistanceKm * factor.costInrPerKm) / divisor);

  return {
    mode,
    label: mode === 'carpool' ? `Carpool (${divisor} occupants)` : factor.label,
    weeklyCo2Kg,
    monthlyCo2Kg,
    weeklyPm25Grams,
    weeklyNoxGrams,
    weeklyCostInr,
  };
}

export function simulateEmissionsImpact(input: SimulationInput): SimulationResult {
  const effectiveBaselineDays = Math.max(0, input.commuteDaysPerWeek);
  const effectiveAltDays = Math.max(0, input.commuteDaysPerWeek - input.avoidedTripsPerWeek);

  const baselineWeeklyKm = Math.max(0, input.dailyDistanceKm * effectiveBaselineDays);
  const altWeeklyKm = Math.max(0, input.dailyDistanceKm * effectiveAltDays);

  const baseline = computeModeImpact(
    input.baselineMode,
    baselineWeeklyKm,
    input.carpoolOccupancy
  );
  const alternative = computeModeImpact(
    input.alternativeMode,
    altWeeklyKm,
    input.carpoolOccupancy
  );

  const weeklyCo2Kg = Number((baseline.weeklyCo2Kg - alternative.weeklyCo2Kg).toFixed(2));
  const monthlyCo2Kg = Number((baseline.monthlyCo2Kg - alternative.monthlyCo2Kg).toFixed(2));
  const weeklyPm25Grams = Number(
    (baseline.weeklyPm25Grams - alternative.weeklyPm25Grams).toFixed(2)
  );
  const weeklyNoxGrams = Number((baseline.weeklyNoxGrams - alternative.weeklyNoxGrams).toFixed(2));
  const weeklyCostInr = baseline.weeklyCostInr - alternative.weeklyCostInr;
  const percentCo2Reduction =
    baseline.weeklyCo2Kg > 0
      ? Number(((weeklyCo2Kg / baseline.weeklyCo2Kg) * 100).toFixed(1))
      : 0;

  return {
    input,
    baseline,
    alternative,
    savings: {
      weeklyCo2Kg,
      monthlyCo2Kg,
      weeklyPm25Grams,
      weeklyNoxGrams,
      weeklyCostInr,
      percentCo2Reduction,
    },
    methodology: EMISSION_METHODOLOGY_META,
  };
}
