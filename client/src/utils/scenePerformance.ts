export interface ScenePerformanceConfig {
  dpr: [number, number];
  shadows: boolean;
  isMobile: boolean;
  maxParticles: number;
}

export function getScenePerformanceConfig(lowGraphicsMode: boolean): ScenePerformanceConfig {
  const isMobile =
    typeof window !== 'undefined' ? window.innerWidth < 768 : false;

  if (lowGraphicsMode || isMobile) {
    return {
      dpr: [1, 1.25],
      shadows: false,
      isMobile,
      maxParticles: 150,
    };
  }

  return {
    dpr: [1, 1.75],
    shadows: true,
    isMobile: false,
    maxParticles: 360,
  };
}
