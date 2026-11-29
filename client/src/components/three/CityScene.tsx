import React from 'react';
import { CityBuildings } from './CityBuildings';
import { CityRoads } from './CityRoads';
import { CityVegetation } from './CityVegetation';
import { CityVehicles } from './CityVehicles';
import { PollutionParticles } from './PollutionParticles';
import { AtmosphericFog } from './AtmosphericFog';
import { SceneLighting } from './SceneLighting';
import { AqiVisualParams } from '../../utils/aqiVisualMapping';

export function CityScene({
  visuals,
  paused = false,
  showPollution = true,
  shadows = true,
  carCount = 6,
  busCount = 2,
  children,
}: {
  visuals: AqiVisualParams;
  paused?: boolean;
  showPollution?: boolean;
  shadows?: boolean;
  carCount?: number;
  busCount?: number;
  children?: React.ReactNode;
}) {
  return (
    <>
      <AtmosphericFog
        fogColor={visuals.fogColor}
        fogDensity={visuals.fogDensity}
        enabled={showPollution}
      />
      <SceneLighting
        ambientIntensity={visuals.ambientIntensity}
        sunColor={visuals.sunColor}
        shadows={shadows}
      />
      <CityBuildings />
      <CityRoads />
      <CityVegetation />
      <CityVehicles paused={paused} carCount={carCount} busCount={busCount} />
      <PollutionParticles
        count={visuals.particleCount}
        color={visuals.particleColor}
        opacity={visuals.particleOpacity}
        paused={paused}
        visible={showPollution}
      />
      {children}
    </>
  );
}
