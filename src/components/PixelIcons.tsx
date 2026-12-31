import type {
  CompoundId,
  LandmarkId,
  MegaProjectId,
  Period8Symbol,
  SiteId,
  TrophyId,
  UpgradeId,
} from '../types/game';
import { RigArt64 } from './RigArt64';

interface IconProps {
  className?: string;
}

const HUD_ICON_COLS = 4;
const HUD_SHEET_URL = '/sprites/hud-icons.png?v=px3';

function HudSprite({ col, className }: { col: number; className: string }) {
  return (
    <span
      className={`relative inline-block overflow-hidden select-none align-middle ${className}`}
      aria-hidden="true"
    >
      <img
        src={HUD_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${HUD_ICON_COLS * 100}%`,
          height: '100%',
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translateX(${-(col * 100) / HUD_ICON_COLS}%)`,
        }}
      />
    </span>
  );
}

/** 32x32 Pixel-Art Gold Municipal Dollar Coin */
export function CoinIcon({ className = 'w-5 h-5' }: IconProps) {
  return <HudSprite col={0} className={className} />;
}

/** 32x32 Pixel-Art High-Voltage Grid Lightning Bolt */
export function BoltIcon({ className = 'w-5 h-5' }: IconProps) {
  return <HudSprite col={1} className={className} />;
}

/** 32x32 Pixel-Art Conical Erlenmeyer Elemental Flask */
export function ElementVialIcon({
  collected = true,
  className = 'w-5 h-5',
}: IconProps & { collected?: boolean }) {
  return <HudSprite col={collected ? 2 : 3} className={className} />;
}

/** 32-bit Speaker Icon */
export function SoundIcon({ enabled, className = 'w-4 h-4' }: IconProps & { enabled: boolean }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect x="1" y="5" width="4" height="6" fill="#182028" />
      <rect x="4" y="3" width="3" height="10" fill="#182028" />
      <rect x="6" y="1" width="4" height="14" fill="#182028" />
      <rect x="2" y="6" width="3" height="4" fill="#f8f7ee" />
      <rect x="5" y="4" width="2" height="8" fill="#d8d6c8" />
      <rect x="7" y="2" width="2" height="12" fill="#f8f7ee" />
      {enabled ? (
        <>
          <rect x="11" y="5" width="2" height="6" fill="#ffe066" />
          <rect x="14" y="3" width="2" height="10" fill="#62e37d" />
        </>
      ) : (
        <>
          <rect x="11" y="5" width="2" height="2" fill="#ff6b77" />
          <rect x="13" y="7" width="2" height="2" fill="#ff6b77" />
          <rect x="11" y="9" width="2" height="2" fill="#ff6b77" />
          <rect x="13" y="5" width="2" height="2" fill="#ff6b77" />
          <rect x="11" y="7" width="2" height="2" fill="#ff6b77" />
          <rect x="13" y="9" width="2" height="2" fill="#ff6b77" />
        </>
      )}
    </svg>
  );
}

/* ==================== BOTTOM FOLDER-TAB PIXEL ICONS (32x32) ==================== */

const TAB_ICON_COLS = 6;
const TAB_SHEET_URL = '/sprites/tab-icons.png?v=px1';

function TabSprite({ col, className }: { col: number; className: string }) {
  return (
    <span
      className={`relative inline-block overflow-hidden select-none align-middle ${className}`}
      aria-hidden="true"
    >
      <img
        src={TAB_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${TAB_ICON_COLS * 100}%`,
          height: '100%',
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translateX(${-(col * 100) / TAB_ICON_COLS}%)`,
        }}
      />
    </span>
  );
}

/** 32x32 Pixel-Art Industrial Mining Pickaxe */
export function TabRigsIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={0} className={className} />;
}

/** 32x32 Pixel-Art Municipal Supply Shopfront */
export function TabShopIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={1} className={className} />;
}

/** 32x32 Pixel-Art Town Clocktower & Foundry Skyline */
export function TabTownIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={2} className={className} />;
}

/** 32x32 Pixel-Art Stepped Periodic Table Grid */
export function TabTableIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={3} className={className} />;
}

/** 32x32 Pixel-Art Brass Ticker-Tape Market Monitor */
export function TabMarketIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={4} className={className} />;
}

/** 32x32 Pixel-Art Municipal Ledger Clipboard & Settings Gear */
export function TabMenuIcon({ className = 'w-6 h-6' }: IconProps) {
  return <TabSprite col={5} className={className} />;
}

/**
 * Delegates to the 30 bespoke 64x64 pixel-art illustrations in RigArt64.tsx
 */
export function SitePixelIcon({
  siteId,
  className = 'w-16 h-16',
}: {
  siteId: SiteId;
  className?: string;
}) {
  return <RigArt64 siteId={siteId} className={className} />;
}

const SHEET_4X2_COLS = 4;
const SHEET_4X2_ROWS = 2;

function Sprite4x2({
  url,
  idx,
  className,
}: {
  url: string;
  idx: number;
  className: string;
}) {
  const col = idx % SHEET_4X2_COLS;
  const row = Math.floor(idx / SHEET_4X2_COLS);

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={url}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${SHEET_4X2_COLS * 100}%`,
          height: `${SHEET_4X2_ROWS * 100}%`,
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / SHEET_4X2_COLS}%, ${-(row * 100) / SHEET_4X2_ROWS}%)`,
        }}
      />
    </div>
  );
}

const UTILITY_COLS = 5;
const UTILITY_ROWS = 2;
const UTILITY_SHEET_URL = '/sprites/utility-icons.png?v=px6';
const UTILITY_SPRITE_INDEX: Record<UpgradeId, number> = {
  generators: 0,
  geothermal_plants: 1,
  fission_reactors: 2,
  fusion_reactors: 3,
  transmission: 4,
  drills: 5,
  cryo: 6,
  liquid_helium_chiller: 7,
  magnetic_heat_sink: 8,
  spectrometer: 9,
};

export function UpgradePixelIcon({
  id,
  className = 'w-12 h-12',
}: {
  id: UpgradeId;
  className?: string;
}) {
  const idx = UTILITY_SPRITE_INDEX[id] ?? 0;
  const col = idx % UTILITY_COLS;
  const row = Math.floor(idx / UTILITY_COLS);

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={UTILITY_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${UTILITY_COLS * 100}%`,
          height: `${UTILITY_ROWS * 100}%`,
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / UTILITY_COLS}%, ${-(row * 100) / UTILITY_ROWS}%)`,
        }}
      />
    </div>
  );
}

const COMPOUNDS_SHEET_URL = '/sprites/compounds-sheet.png?v=px5';
const COMPOUND_SPRITE_INDEX: Record<CompoundId, number> = {
  steel_beam: 0,
  brass_valves: 1,
  optic_glass: 2,
  grid_battery: 3,
  tungsten_carbide: 4,
  titanium_alloy: 5,
  superconductor: 6,
  shielded_core: 7,
};

export function CompoundPixelIcon({
  id,
  className = 'w-12 h-12',
}: {
  id: CompoundId;
  className?: string;
}) {
  return <Sprite4x2 url={COMPOUNDS_SHEET_URL} idx={COMPOUND_SPRITE_INDEX[id] ?? 0} className={className} />;
}

const LANDMARKS_SHEET_URL = '/sprites/landmarks-sheet.png?v=px5';
const LANDMARK_SPRITE_INDEX: Record<LandmarkId, number> = {
  water_tower: 0,
  neon_district: 1,
  optic_spire: 2,
  battery_bank: 3,
  titanium_bridge: 4,
  cryo_observatory: 5,
  assay_mint: 6,
  tokamak_dome: 7,
};

export function LandmarkPixelIcon({
  id,
  className = 'w-12 h-12',
}: {
  id: LandmarkId;
  className?: string;
}) {
  return <Sprite4x2 url={LANDMARKS_SHEET_URL} idx={LANDMARK_SPRITE_INDEX[id] ?? 0} className={className} />;
}

const MEGAPROJECT_ICONS_URL = '/sprites/megaproject-icons.png?v=px1';
const MEGAPROJECT_ICON_INDEX: Record<MegaProjectId, number> = {
  orbital_elevator: 0,
  grand_museum: 1,
  fusion_ring: 2,
};

export function MegaProjectPixelIcon({
  id,
  className = 'w-12 h-12',
}: {
  id: MegaProjectId;
  className?: string;
}) {
  const idx = MEGAPROJECT_ICON_INDEX[id] ?? 0;
  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      <img
        src={MEGAPROJECT_ICONS_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '300%',
          height: '100%',
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translateX(${-(idx * 100) / 3}%)`,
        }}
      />
    </div>
  );
}

const PERIOD8_SHEET_URL = '/sprites/period8-sheet.png?v=px1';
const PERIOD8_SPRITE_INDEX: Record<Period8Symbol, number> = {
  Uue: 0,
  Ubn: 1,
  Ubu: 2,
  Ubb: 3,
  Ubt: 4,
  Ubq: 5,
  Ubp: 6,
  Ubh: 7,
};

export function Period8PixelIcon({
  symbol,
  discovered = true,
  className = 'w-12 h-12',
}: {
  symbol: Period8Symbol;
  discovered?: boolean;
  className?: string;
}) {
  const idx = PERIOD8_SPRITE_INDEX[symbol] ?? 0;
  const col = idx % 4;
  const row = Math.floor(idx / 4);
  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        filter: discovered ? 'none' : 'grayscale(0.95) brightness(0.45)',
      }}
    >
      <img
        src={PERIOD8_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '400%',
          height: '200%',
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / 4}%, ${-(row * 100) / 2}%)`,
        }}
      />
    </div>
  );
}

const TROPHIES_SHEET_URL = '/sprites/trophies-sheet.png?v=px2';
const TROPHY_SPRITE_INDEX: Record<TrophyId, number> = {
  periodic_laureate: 0,
  million_dollar_utility: 1,
  grid_titan_10gw: 2,
  thermal_equilibrium: 3,
  all_green_fleet: 4,
  full_foundry_rigging: 5,
  master_metallurgist: 6,
  grand_capital: 7,
  worlds_fair_patron: 8,
  island_of_stability: 9,
  centimillionaire_utility: 10,
  self_driving_utility: 11,
  total_infrastructure: 12,
};

export function TrophyPixelIcon({
  id,
  unlocked = true,
  className = 'w-12 h-12',
}: {
  id: TrophyId;
  unlocked?: boolean;
  className?: string;
}) {
  const idx = TROPHY_SPRITE_INDEX[id] ?? 0;
  const col = idx % 5;
  const row = Math.floor(idx / 5);
  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        filter: unlocked ? 'none' : 'grayscale(1) brightness(0.42) contrast(1.1)',
      }}
    >
      <img
        src={TROPHIES_SHEET_URL}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '500%',
          height: '300%',
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / 5}%, ${-(row * 100) / 3}%)`,
        }}
      />
    </div>
  );
}
