import type { SiteId } from '../types/game';

interface RigArt64Props {
  siteId: SiteId;
  className?: string;
}

const RIG_COLS = 6;
const RIG_ROWS = 5;
const RIG_SHEET_URL = '/sprites/rigs-sheet.png?v=px2';

const RIG_SPRITE_INDEX: Record<SiteId, number> = {
  // Sector 1: Surface Quarry & Mines (6)
  surface_quarry: 0,
  bauxite_pit: 1,
  galena_shaft: 2,
  alloy_mine: 3,
  silver_vein: 4,
  metalloid_drift: 5,
  // Sector 2: Brine, Salts & Evaporites (6)
  brine_pond: 6,
  lithium_pan: 7,
  halide_vat: 8,
  alkali_well: 9,
  smelter_flue: 10,
  radio_evaporator: 11,
  // Sector 3: Atmospheric & Cryo Towers (2)
  air_tower: 12,
  noble_still: 13,
  // Sector 4: Deep Core Drills & Rare Earths (9)
  titanium_bore: 14,
  refractory_drill: 15,
  noble_metal_rig: 16,
  osmium_sink: 17,
  rare_earth_1: 18,
  rare_earth_2: 19,
  rare_earth_3: 20,
  rare_earth_4: 21,
  actinide_shaft: 22,
  // Sector 5: Particle Accelerators & Synthesizers (7)
  isotope_breeder: 23,
  transuranic_ring: 24,
  fermium_collider: 25,
  transactinide_1: 26,
  transactinide_2: 27,
  superheavy_1: 28,
  superheavy_2: 29,
};

/**
 * Renders one of the 30 bespoke 64x64 crisp pixel-art rig scenes from rigs-sheet.png.
 */
export function RigArt64({ siteId, className = 'w-16 h-16' }: RigArt64Props) {
  const idx = RIG_SPRITE_INDEX[siteId] ?? 0;
  const col = idx % RIG_COLS;
  const row = Math.floor(idx / RIG_COLS);

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={RIG_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${RIG_COLS * 100}%`,
          height: `${RIG_ROWS * 100}%`,
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / RIG_COLS}%, ${-(row * 100) / RIG_ROWS}%)`,
        }}
      />
    </div>
  );
}
