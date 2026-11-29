export function SceneLighting({
  ambientIntensity = 0.75,
  sunColor = '#FFFBEB',
  shadows = true,
}: {
  ambientIntensity?: number;
  sunColor?: string;
  shadows?: boolean;
}) {
  return (
    <>
      <hemisphereLight args={['#E0F2FE', '#14532D', ambientIntensity * 0.65]} />
      <ambientLight intensity={ambientIntensity * 0.4} />
      <directionalLight
        position={[14, 22, 12]}
        intensity={1.25}
        color={sunColor}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
    </>
  );
}
