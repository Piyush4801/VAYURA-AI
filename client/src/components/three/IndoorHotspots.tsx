import { Html } from '@react-three/drei';

export interface IndoorHotspotItem {
  id: string;
  room: 'living_room' | 'bedroom' | 'kitchen';
  label: string;
  position: [number, number, number];
  risk: string;
  recommendation: string;
  lowCostTip: string;
}

export const INDOOR_HOTSPOTS: IndoorHotspotItem[] = [
  {
    id: 'gas_stove',
    room: 'kitchen',
    label: 'Gas Stove',
    position: [-2.4, 1.1, -1.8],
    risk: 'Gas combustion & high-heat frying release bursts of PM2.5 and NO₂.',
    recommendation: 'Run your exhaust fan during cooking and for 10 minutes afterward.',
    lowCostTip: 'Cover pots with lids and prefer pressure cooking or steaming.',
  },
  {
    id: 'exhaust_fan',
    room: 'kitchen',
    label: 'Exhaust Fan',
    position: [-2.4, 2.2, -2.5],
    risk: 'Without active exhaust, cooking fumes spread into adjacent living areas.',
    recommendation: 'Clean grease filters monthly so airflow stays unobstructed.',
    lowCostTip: 'If no exhaust fan is installed, crack the nearest kitchen window while cooking.',
  },
  {
    id: 'incense',
    room: 'living_room',
    label: 'Incense / Candles',
    position: [1.6, 0.9, -1.2],
    risk: 'Burning incense (agarbatti), dhoop, or candles produces concentrated indoor smoke.',
    recommendation: 'Pause indoor incense/candles on high-smog days.',
    lowCostTip: 'Use non-combustion alternatives like essential oil diffusers sparingly or fresh flowers.',
  },
  {
    id: 'air_purifier',
    room: 'living_room',
    label: 'HEPA Air Purifier',
    position: [2.7, 0.8, 1.3],
    risk: 'Purifiers lose effectiveness if doors/windows remain wide open to heavy outdoor smog.',
    recommendation: 'Place centrally with doors closed and clean pre-filters every 2–3 weeks.',
    lowCostTip: 'Seal window/door gaps with inexpensive foam weatherstripping.',
  },
  {
    id: 'windows',
    room: 'bedroom',
    label: 'Windows & Drafts',
    position: [2.9, 1.5, -2.4],
    risk: 'Keeping windows open during high outdoor AQI lets traffic soot and PM2.5 enter.',
    recommendation: 'Time brief cross-ventilation for clearer mid-afternoon hours when outdoor AQI drops.',
    lowCostTip: 'Use rolled damp towels or draft stoppers under doors during severe smog.',
  },
  {
    id: 'dust_zone',
    room: 'bedroom',
    label: 'Dust & Bedding',
    position: [0.3, 0.6, 1.8],
    risk: 'Dry sweeping resuspends settled PM10 dust and allergens back into breathing zones.',
    recommendation: 'Switch from dry brooms to damp mopping and microfiber cloths.',
    lowCostTip: 'Keep outdoor shoes at the entrance on a mat.',
  },
];

export function IndoorHotspots({
  selectedHotspotId,
  onSelect,
}: {
  selectedHotspotId: string | null;
  onSelect: (item: IndoorHotspotItem) => void;
}) {
  return (
    <>
      {INDOOR_HOTSPOTS.map((h) => (
        <Html key={h.id} position={h.position} center distanceFactor={10}>
          <button
            type="button"
            onClick={() => onSelect(h)}
            className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow transition ${
              selectedHotspotId === h.id
                ? 'border-white bg-[#166534] text-white'
                : 'border-emerald-200 bg-white/95 text-[#17251D] hover:bg-emerald-50'
            }`}
          >
            {h.label}
          </button>
        </Html>
      ))}
    </>
  );
}
