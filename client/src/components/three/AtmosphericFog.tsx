export function AtmosphericFog({
  fogColor,
  fogDensity,
  enabled = true,
}: {
  fogColor: string;
  fogDensity: number;
  enabled?: boolean;
}) {
  if (!enabled) {
    return <color attach="background" args={['#E6F4F1']} />;
  }

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fogExp2 attach="fog" args={[fogColor, fogDensity]} />
    </>
  );
}
