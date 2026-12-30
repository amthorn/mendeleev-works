import type { SiteId, UpgradeId } from '../types/game';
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

export function UpgradePixelIcon({
  id,
  className = 'w-10 h-10',
}: {
  id: UpgradeId;
  className?: string;
}) {
  switch (id) {
    case 'generators':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="24" height="24" fill="#7ec8f2" />
          <rect x="0" y="18" width="24" height="6" fill="#52b34c" />
          <rect x="3" y="5" width="18" height="12" fill="#182028" />
          <rect x="4" y="6" width="16" height="10" fill="#245ca8" />
          <rect x="4" y="10" width="16" height="2" fill="#6ae8fc" />
          <rect x="11" y="6" width="2" height="10" fill="#6ae8fc" />
          <rect x="5" y="7" width="4" height="2" fill="#9befff" />
          <rect x="9" y="17" width="6" height="4" fill="#182028" />
          <rect x="10" y="17" width="4" height="3" fill="#e5ac24" />
        </svg>
      );
    case 'transmission':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="24" height="24" fill="#dbeaff" />
          <rect x="0" y="19" width="24" height="5" fill="#63b856" />
          <rect x="10" y="3" width="4" height="17" fill="#182028" />
          <rect x="11" y="4" width="2" height="15" fill="#b8c6d6" />
          <rect x="4" y="6" width="16" height="3" fill="#182028" />
          <rect x="5" y="7" width="14" height="1" fill="#e87d2e" />
          <rect x="6" y="12" width="12" height="3" fill="#182028" />
          <rect x="7" y="13" width="10" height="1" fill="#e87d2e" />
          <rect x="8" y="18" width="8" height="3" fill="#182028" />
          <rect x="9" y="19" width="6" height="1" fill="#708498" />
        </svg>
      );
    case 'drills':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="24" height="24" fill="#40332b" />
          <rect x="5" y="3" width="14" height="5" fill="#182028" />
          <rect x="6" y="4" width="12" height="3" fill="#e5ac24" />
          <rect x="7" y="8" width="10" height="5" fill="#182028" />
          <rect x="8" y="8" width="8" height="4" fill="#d4dee8" />
          <rect x="8" y="8" width="3" height="4" fill="#ffffff" />
          <rect x="9" y="13" width="6" height="4" fill="#182028" />
          <rect x="10" y="13" width="4" height="3" fill="#9fb2c7" />
          <rect x="11" y="17" width="2" height="4" fill="#ffe047" />
        </svg>
      );
    case 'cryo':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="24" height="24" fill="#1d324d" />
          <rect x="10" y="3" width="4" height="18" fill="#182028" />
          <rect x="3" y="10" width="18" height="4" fill="#182028" />
          <rect x="11" y="4" width="2" height="16" fill="#6ae8fc" />
          <rect x="4" y="11" width="16" height="2" fill="#6ae8fc" />
          <rect x="6" y="6" width="3" height="3" fill="#ffffff" />
          <rect x="15" y="6" width="3" height="3" fill="#ffffff" />
          <rect x="6" y="15" width="3" height="3" fill="#ffffff" />
          <rect x="15" y="15" width="3" height="3" fill="#ffffff" />
          <rect x="10" y="10" width="4" height="4" fill="#dff9ff" />
        </svg>
      );
    case 'spectrometer':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="24" height="24" fill="#231c36" />
          <rect x="3" y="18" width="18" height="3" fill="#182028" />
          <rect x="4" y="19" width="16" height="1" fill="#f8f7ee" />
          <rect x="4" y="12" width="4" height="6" fill="#ff5c93" />
          <rect x="10" y="8" width="4" height="10" fill="#38c958" />
          <rect x="16" y="4" width="4" height="14" fill="#ffe047" />
          <rect x="17" y="5" width="1" height="12" fill="#ffffff" />
        </svg>
      );
  }
}
