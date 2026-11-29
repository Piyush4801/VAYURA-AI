import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { mapAqiToVisuals } from '../utils/aqiVisualMapping';
import { getScenePerformanceConfig } from '../utils/scenePerformance';
import { useReducedMotion } from './useReducedMotion';
import { useWebGLSupport } from './useWebGLSupport';

export function useAirQualityScene() {
  const { report, lowGraphicsMode } = useApp();
  const webglSupported = useWebGLSupport();
  const prefersReducedMotion = useReducedMotion();

  const usAqi = report?.current.usAqi ?? 145;
  const categoryKey = report?.classification.categoryKey;

  const visuals = useMemo(
    () => mapAqiToVisuals(usAqi, categoryKey, lowGraphicsMode),
    [usAqi, categoryKey, lowGraphicsMode]
  );

  const perf = useMemo(
    () => getScenePerformanceConfig(lowGraphicsMode),
    [lowGraphicsMode]
  );

  return {
    report,
    usAqi,
    visuals,
    perf,
    webglSupported,
    prefersReducedMotion,
    lowGraphicsMode,
  };
}
