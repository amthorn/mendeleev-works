import type { CompoundId, LandmarkId, SiteId, UpgradeId } from '../types/game';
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

/* ==================== BOTTOM FOLDER-TAB PIXEL ICONS (16x16) ==================== */

export function TabRigsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Pickaxe / Mining Rig Icon */}
      <rect x="3" y="1" width="8" height="3" fill="#182028" />
      <rect x="9" y="2" width="5" height="4" fill="#182028" />
      <rect x="11" y="5" width="4" height="5" fill="#182028" />
      <rect x="4" y="2" width="6" height="2" fill="#9fb2c7" />
      <rect x="9" y="3" width="4" height="2" fill="#dce8f5" />
      <rect x="12" y="5" width="2" height="4" fill="#9fb2c7" />
      {/* Wooden handle */}
      <rect x="8" y="5" width="3" height="3" fill="#182028" />
      <rect x="6" y="7" width="3" height="3" fill="#182028" />
      <rect x="4" y="9" width="3" height="3" fill="#182028" />
      <rect x="2" y="11" width="3" height="3" fill="#182028" />
      <rect x="9" y="5" width="2" height="2" fill="#d99638" />
      <rect x="7" y="7" width="2" height="2" fill="#b87422" />
      <rect x="5" y="9" width="2" height="2" fill="#d99638" />
      <rect x="3" y="11" width="2" height="2" fill="#b87422" />
    </svg>
  );
}

export function TabShopIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Municipal Rig Shop / Awning Storefront Icon */}
      <rect x="1" y="2" width="14" height="5" fill="#182028" />
      <rect x="2" y="3" width="3" height="3" fill="#cc2936" />
      <rect x="5" y="3" width="3" height="3" fill="#f8f7ee" />
      <rect x="8" y="3" width="3" height="3" fill="#cc2936" />
      <rect x="11" y="3" width="3" height="3" fill="#f8f7ee" />
      <rect x="2" y="7" width="12" height="8" fill="#182028" />
      <rect x="3" y="8" width="10" height="6" fill="#d99a3e" />
      <rect x="4" y="9" width="4" height="3" fill="#82d9ff" />
      <rect x="9" y="9" width="3" height="5" fill="#5e401c" />
    </svg>
  );
}

export function TabTownIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Town Hall Cupola & Foundry Chimney Icon */}
      <rect x="7" y="1" width="2" height="2" fill="#ffe066" />
      <rect x="5" y="3" width="6" height="3" fill="#182028" />
      <rect x="6" y="4" width="4" height="2" fill="#e5ac24" />
      <rect x="2" y="6" width="12" height="9" fill="#182028" />
      <rect x="3" y="7" width="10" height="7" fill="#b86253" />
      <rect x="4" y="8" width="2" height="2" fill="#ffe066" />
      <rect x="10" y="8" width="2" height="2" fill="#5ce6ff" />
      <rect x="7" y="10" width="2" height="4" fill="#3a2518" />
      <rect x="1" y="14" width="14" height="1" fill="#506275" />
    </svg>
  );
}

export function TabTableIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Periodic Table Mini Grid Icon */}
      <rect x="1" y="2" width="14" height="12" fill="#182028" />
      <rect x="2" y="3" width="3" height="3" fill="#e85d5d" />
      <rect x="11" y="3" width="3" height="3" fill="#a97dff" />
      <rect x="2" y="7" width="3" height="2" fill="#e89b48" />
      <rect x="5" y="7" width="3" height="2" fill="#d9b44a" />
      <rect x="8" y="7" width="3" height="2" fill="#4ec99e" />
      <rect x="11" y="7" width="3" height="2" fill="#5c9eff" />
      <rect x="2" y="10" width="3" height="3" fill="#3ec7db" />
      <rect x="5" y="10" width="3" height="3" fill="#d9b44a" />
      <rect x="8" y="10" width="3" height="3" fill="#5cd66c" />
      <rect x="11" y="10" width="3" height="3" fill="#e574d8" />
    </svg>
  );
}

export function TabMarketIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Ticker Chart & Coin Icon */}
      <rect x="1" y="2" width="14" height="12" fill="#182028" />
      <rect x="2" y="3" width="12" height="10" fill="#182330" />
      <rect x="3" y="9" width="2" height="3" fill="#e85d5d" />
      <rect x="6" y="7" width="2" height="5" fill="#ffe066" />
      <rect x="9" y="5" width="2" height="7" fill="#38c958" />
      <rect x="12" y="4" width="2" height="8" fill="#62f598" />
    </svg>
  );
}

export function TabMenuIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {/* Municipal Ledger / Clipboard Icon */}
      <rect x="3" y="1" width="10" height="14" fill="#182028" />
      <rect x="5" y="1" width="6" height="3" fill="#e5ac24" />
      <rect x="4" y="3" width="8" height="11" fill="#f8f7ee" />
      <rect x="5" y="5" width="6" height="1" fill="#2968b8" />
      <rect x="5" y="8" width="6" height="1" fill="#506070" />
      <rect x="5" y="11" width="4" height="1" fill="#506070" />
    </svg>
  );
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
