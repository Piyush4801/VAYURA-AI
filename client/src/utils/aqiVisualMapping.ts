import { AqiCategoryKey } from '../types';

export interface AqiVisualParams {
  particleCount: number;
  particleOpacity: number;
  particleColor: string;
  fogColor: string;
  fogDensity: number;
  skyTint: string;
  ambientIntensity: number;
  sunColor: string;
  label: string;
}

/**
 * Maps US EPA AQI values to illustrative visual parameters for the 3D scene.
 * These are conceptual representations, not physical visibility or atmospheric dispersion models.
 */
export function mapAqiToVisuals(
  usAqi: number,
  categoryKey: AqiCategoryKey | undefined,
  lowGraphics: boolean
): AqiVisualParams {
  const scale = lowGraphics ? 0.45 : 1;

  if (usAqi <= 50 || categoryKey === 'good') {
    return {
      particleCount: Math.round(40 * scale),
      particleOpacity: 0.25,
      particleColor: '#A7F3D0',
      fogColor: '#E6F4F1',
      fogDensity: 0.008,
      skyTint: '#D8F3DC',
      ambientIntensity: 0.9,
      sunColor: '#FFFBEB',
      label: 'Clearer atmosphere (low conceptual particle density)',
    };
  }

  if (usAqi <= 100 || categoryKey === 'moderate') {
    return {
      particleCount: Math.round(90 * scale),
      particleOpacity: 0.4,
      particleColor: '#FDE68A',
      fogColor: '#E5E7EB',
      fogDensity: 0.014,
      skyTint: '#E2E8F0',
      ambientIntensity: 0.8,
      sunColor: '#FEF3C7',
      label: 'Light atmospheric haze',
    };
  }

  if (usAqi <= 150 || categoryKey === 'unhealthy_sensitive') {
    return {
      particleCount: Math.round(160 * scale),
      particleOpacity: 0.55,
      particleColor: '#FDBA74',
      fogColor: '#D6D3D1',
      fogDensity: 0.022,
      skyTint: '#E7E5E4',
      ambientIntensity: 0.7,
      sunColor: '#FDE68A',
      label: 'Moderate haze & elevated particulate density',
    };
  }

  if (usAqi <= 200 || categoryKey === 'unhealthy') {
    return {
      particleCount: Math.round(240 * scale),
      particleOpacity: 0.68,
      particleColor: '#FCA5A5',
      fogColor: '#CBD5E1',
      fogDensity: 0.032,
      skyTint: '#CBD5E1',
      ambientIntensity: 0.6,
      sunColor: '#FED7AA',
      label: 'Heavy haze & high conceptual particle density',
    };
  }

  return {
    particleCount: Math.round(340 * scale),
    particleOpacity: 0.82,
    particleColor: '#A8A29E',
    fogColor: '#94A3B8',
    fogDensity: 0.046,
    skyTint: '#94A3B8',
    ambientIntensity: 0.5,
    sunColor: '#FDBA74',
    label: 'Dense stylized winter smog & reduced visibility',
  };
}
