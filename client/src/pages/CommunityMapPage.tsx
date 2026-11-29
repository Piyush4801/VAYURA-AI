import { lazy, Suspense, useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { Compass, Globe, Info, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { AirQualityReport, GeocodedLocation } from '../types';
import { Button, Card, Skeleton } from '../components/ui/primitives';

const EarthGlobe = lazy(() =>
  import('../components/three/EarthGlobe').then((m) => ({
    default: m.EarthGlobe,
  }))
);

const COMPARISON_CITIES: GeocodedLocation[] = [
  { id: 1273294, name: 'New Delhi', latitude: 28.6139, longitude: 77.209, country: 'India', admin1: 'Delhi' },
  { id: 1275339, name: 'Mumbai', latitude: 19.076, longitude: 72.8777, country: 'India', admin1: 'Maharashtra' },
  { id: 1277333, name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946, country: 'India', admin1: 'Karnataka' },
  { id: 1275004, name: 'Kolkata', latitude: 22.5726, longitude: 88.3639, country: 'India', admin1: 'West Bengal' },
  { id: 1264527, name: 'Chennai', latitude: 13.0827, longitude: 80.2707, country: 'India', admin1: 'Tamil Nadu' },
  { id: 1269843, name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, country: 'India', admin1: 'Telangana' },
];

function RecenterMap({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], 6, { animate: true });
  }, [lat, lon, map]);
  return null;
}

export function CommunityMapPage() {
  const { location, setLocation, report, demoMode, setDemoMode } = useApp();
  const [cityReports, setCityReports] = useState<Record<string, AirQualityReport>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let active = true;
    const loadCities = async () => {
      const entries = await Promise.allSettled(
        COMPARISON_CITIES.map(async (c) => {
          const data = await api.airQuality(c, false);
          return [c.name, data] as const;
        })
      );
      if (!active) return;
      const next: Record<string, AirQualityReport> = {};
      for (const e of entries) {
        if (e.status === 'fulfilled') {
          next[e.value[0]] = e.value[1];
        }
      }
      setCityReports(next);
    };
    void loadCities();
    return () => {
      active = false;
    };
  }, []);

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.geocode(searchQuery);
      if (res.results[0]) {
        setDemoMode(false);
        setLocation(res.results[0]);
      }
    } finally {
      setSearching(false);
    }
  };

  const centerLat = report?.location.latitude ?? location.latitude;
  const centerLon = report?.location.longitude ?? location.longitude;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Community Air Quality Map</h1>
          <p className="mt-1 text-xs opacity-70">
            Compare supported city-level US AQI observations across OpenStreetMap.
          </p>
        </div>

        <form onSubmit={(e) => void handleCitySearch(e)} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Jump to city..."
            className="h-9 rounded-xl border border-[#E2E8E5] bg-white px-3 text-xs outline-none dark:border-emerald-900/60 dark:bg-[#111C16]"
          />
          <Button size="sm" type="submit" disabled={searching}>
            <Search className="h-3.5 w-3.5" />
            Find
          </Button>
        </form>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="h-[420px] w-full">
          <MapContainer
            center={[centerLat, centerLon]}
            zoom={6}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <RecenterMap lat={centerLat} lon={centerLon} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Selected Location Marker */}
            {report && (
              <CircleMarker
                center={[report.location.latitude, report.location.longitude]}
                radius={14}
                pathOptions={{
                  color: '#17251D',
                  weight: 2,
                  fillColor: report.classification.colorHex,
                  fillOpacity: 0.85,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <div className="font-bold">
                      {report.location.name} {demoMode ? '(Simulated Demo)' : ''}
                    </div>
                    <div>
                      {report.aqiStandardLabel}: <strong>{report.current.usAqi}</strong> (
                      {report.classification.categoryLabel})
                    </div>
                    <div>
                      PM2.5: {report.current.pm25} µg/m³ • PM10: {report.current.pm10} µg/m³
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            )}

            {/* Comparison City Markers */}
            {COMPARISON_CITIES.map((city) => {
              const cityRep = cityReports[city.name];
              const color = cityRep ? cityRep.classification.colorHex : '#10B981';
              return (
                <CircleMarker
                  key={city.id}
                  center={[city.latitude, city.longitude]}
                  radius={10}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 0.85,
                  }}
                >
                  <Popup>
                    <div className="space-y-1 text-xs">
                      <div className="font-bold">{city.name}</div>
                      {cityRep ? (
                        <>
                          <div>
                            US AQI: <strong>{cityRep.current.usAqi}</strong> (
                            {cityRep.classification.categoryLabel})
                          </div>
                          <div>PM2.5: {cityRep.current.pm25} µg/m³</div>
                        </>
                      ) : (
                        <div>Live city marker</div>
                      )}
                      <button
                        onClick={() => {
                          setDemoMode(false);
                          setLocation(city);
                        }}
                        className="mt-1 font-semibold text-[#166534] underline"
                      >
                        Select this city
                      </button>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      </Card>

      {/* Legend & Transparency Notice */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Compass className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
            US EPA AQI Legend
          </h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {[
              { label: '0–50 Good', color: '#10B981' },
              { label: '51–100 Moderate', color: '#EAB308' },
              { label: '101–150 USG', color: '#F97316' },
              { label: '151–200 Unhealthy', color: '#EF4444' },
              { label: '201–300 Very Unhealthy', color: '#8B5CF6' },
              { label: '301+ Hazardous', color: '#7F1D1D' },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8E5] px-2.5 py-1 dark:border-emerald-950/60"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-2 text-xs opacity-80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#166534] dark:text-[#10B981]" />
            <span>
              Markers display city-scale Open-Meteo data (not street-level hyperlocal sensors).
              A pollution heatmap is intentionally omitted where dense street-level sensor
              networks are unavailable.
            </span>
          </div>
        </Card>
      </div>

      {/* Interactive 3D Globe View */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Globe className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
            3D Global Location View
          </h2>
          <span className="text-xs opacity-65">
            Displays only real available or labeled demo city markers
          </span>
        </div>
        <Suspense fallback={<Skeleton className="h-[300px] w-full" />}>
          <EarthGlobe
            markers={COMPARISON_CITIES.map((c) => ({
              name: c.name,
              latitude: c.latitude,
              longitude: c.longitude,
              usAqi: cityReports[c.name]?.current.usAqi,
              colorHex: cityReports[c.name]?.classification.colorHex,
            }))}
          />
        </Suspense>
      </Card>
    </div>
  );
}
