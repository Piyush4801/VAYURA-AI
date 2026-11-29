/**
 * Documented Emission Factors Configuration
 *
 * Units:
 * - CO2e: kg CO2e per passenger-kilometer (kg CO2e/pkm)
 * - PM2.5 (tailpipe + brake/tire wear estimate): grams per passenger-kilometer (g/pkm)
 * - NOx: grams per passenger-kilometer (g/pkm)
 *
 * Sources & Assumptions:
 * - UK DEFRA / DESNZ Greenhouse Gas Reporting Conversion Factors (passenger transport averages)
 *   and India-specific urban transport context (TERI / ICCT urban bus & two-wheeler averages).
 * - Private car baseline assumes single-occupancy average petrol/diesel passenger car (~0.171 kg CO2e/km).
 *   When carpooling with occupancy N >= 2, per-person emissions divide by occupancy.
 * - Metro/Rail reflects electric urban metro grid-average intensity (~0.035 kg CO2e/pkm).
 * - Public Bus reflects urban transit bus average occupancy (~0.089 kg CO2e/pkm).
 * - Two-wheeler (scooter/motorcycle) reflects ~0.083 kg CO2e/pkm.
 * - Electric Vehicle (2W/4W) reflects Indian grid-average charging (~0.052 kg CO2e/pkm for e-car, ~0.018 for e-2W)
 *   with zero tailpipe NOx/PM2.5 (non-exhaust brake/tire PM2.5 remains small).
 * - Walking and Cycling have 0 operational tailpipe emissions.
 *
 * IMPORTANT: These are illustrative per-capita estimates for educational comparison only.
 * Personal CO2e savings do NOT directly translate into measurable city-wide AQI changes.
 */

export type TransportMode =
  | 'car_solo'
  | 'carpool'
  | 'two_wheeler'
  | 'public_bus'
  | 'metro_rail'
  | 'electric_car'
  | 'cycling'
  | 'walking'
  | 'work_from_home';

export interface EmissionFactor {
  mode: TransportMode;
  label: string;
  co2KgPerPkm: number;
  pm25GramsPerPkm: number;
  noxGramsPerPkm: number;
  costInrPerKm: number;
  notes: string;
}

export const EMISSION_FACTORS: Record<TransportMode, EmissionFactor> = {
  car_solo: {
    mode: 'car_solo',
    label: 'Private Car (Solo)',
    co2KgPerPkm: 0.171,
    pm25GramsPerPkm: 0.025,
    noxGramsPerPkm: 0.28,
    costInrPerKm: 9.5,
    notes: 'Average petrol/diesel passenger car, 1 occupant (DEFRA/ICCT baseline).',
  },
  carpool: {
    mode: 'carpool',
    label: 'Carpool (Shared Car)',
    co2KgPerPkm: 0.171, // divided by occupancy in calculation
    pm25GramsPerPkm: 0.025,
    noxGramsPerPkm: 0.28,
    costInrPerKm: 9.5, // divided by occupancy in calculation
    notes: 'Shared passenger car; per-person impact scales inversely with occupancy.',
  },
  two_wheeler: {
    mode: 'two_wheeler',
    label: 'Petrol Two-Wheeler',
    co2KgPerPkm: 0.083,
    pm25GramsPerPkm: 0.018,
    noxGramsPerPkm: 0.14,
    costInrPerKm: 3.2,
    notes: 'Typical urban petrol scooter/motorcycle (1 rider).',
  },
  public_bus: {
    mode: 'public_bus',
    label: 'Public Bus',
    co2KgPerPkm: 0.089,
    pm25GramsPerPkm: 0.012,
    noxGramsPerPkm: 0.19,
    costInrPerKm: 1.5,
    notes: 'Urban transit bus at average passenger load.',
  },
  metro_rail: {
    mode: 'metro_rail',
    label: 'Metro / Urban Rail',
    co2KgPerPkm: 0.035,
    pm25GramsPerPkm: 0.002,
    noxGramsPerPkm: 0.01,
    costInrPerKm: 2.2,
    notes: 'Electric urban metro; grid-average indirect CO2e, minimal local tailpipe impact.',
  },
  electric_car: {
    mode: 'electric_car',
    label: 'Electric Car',
    co2KgPerPkm: 0.052,
    pm25GramsPerPkm: 0.008,
    noxGramsPerPkm: 0.0,
    costInrPerKm: 2.0,
    notes: 'Grid-charged EV; zero tailpipe NOx, minor non-exhaust brake/tire PM2.5.',
  },
  cycling: {
    mode: 'cycling',
    label: 'Cycling',
    co2KgPerPkm: 0,
    pm25GramsPerPkm: 0,
    noxGramsPerPkm: 0,
    costInrPerKm: 0.2,
    notes: 'Zero operational emissions. Suitable only when outdoor AQI permits.',
  },
  walking: {
    mode: 'walking',
    label: 'Walking',
    co2KgPerPkm: 0,
    pm25GramsPerPkm: 0,
    noxGramsPerPkm: 0,
    costInrPerKm: 0,
    notes: 'Zero operational emissions. Suitable only when outdoor AQI permits.',
  },
  work_from_home: {
    mode: 'work_from_home',
    label: 'Work / Study From Home',
    co2KgPerPkm: 0,
    pm25GramsPerPkm: 0,
    noxGramsPerPkm: 0,
    costInrPerKm: 0,
    notes: 'Avoids commute trips altogether.',
  },
};

export const EMISSION_METHODOLOGY_META = {
  sources: [
    'UK DESNZ / DEFRA Greenhouse Gas Conversion Factors (Passenger Transport)',
    'ICCT & TERI Urban India Transport Emission Reference Benchmarks',
  ],
  disclaimer:
    'All figures are illustrative per-person estimates based on average vehicle factors. CO2e represents global greenhouse gas impact, whereas PM2.5 and NOx represent local tailpipe/wear emissions. Personal CO2e savings do not directly map to measurable city-wide AQI changes.',
};
