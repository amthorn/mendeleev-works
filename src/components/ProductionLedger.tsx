import { useState } from 'react';
import { CATEGORY_META } from '../data/elements';
import { COMPOUNDS, COMPOUND_BY_ID } from '../data/foundryConfig';
import { SECTORS, SITE_BY_ID } from '../data/gameConfig';
import {
  canAffordCost,
  getEffectiveRigLevelUpCost,
  getElementMarketPrice,
  getElementMiningRatePerMin,
  getRigActiveModules,
  getRigAutoSellProfitPerMin,
  getRigAutoSellThreshold,
  getRigBoostCost,
  getRigCycleSec,
  getRigHeatGenForLevel,
  getRigHeatGenPerSec,
  getRigLevelPowerFactor,
  getRigModuleSlotCount,
  getRigModules,
  getRigModulesAutoSellMultiplier,
  getRigPowerMW,
  getRigPowerMWForLevel,
  getRigSellRefund,
  isAcceleratorSite,
} from '../engine/gameEngine';
import type {
  CompoundId,
  ElementDef,
  GameState,
  OwnedRig,
  SectorId,
  SiteDef,
  SiteId,
} from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { CostPills } from './CostPills';
import { ElementArt64 } from './ElementArt64';
import {
  BoltIcon,
  CompoundPixelIcon,
  SitePixelIcon,
} from './PixelIcons';

const AUTO_SELL_PRESETS = [0, 10, 25, 50, 100, 200, 300];

export type RigSortKey = 'progression' | 'atomic' | 'alpha' | 'speed' | 'profit' | 'stock' | 'mw';
export type RigSortDir = 'asc' | 'desc';
export type FleetUpgradeFilter = 'all' | 'upgradeable' | 'maxed';

const SORT_OPTIONS: { key: RigSortKey; label: string; title: string }[] = [
  { key: 'progression', label: 'PROGRESS', title: 'Chronological rig progression order (early game ↔ endgame)' },
  { key: 'atomic', label: 'ATOMIC #', title: 'Order by element atomic number (Z)' },
  { key: 'alpha', label: 'A-Z', title: 'Order alphabetically by element name' },
  { key: 'speed', label: 'SPEED', title: 'Order by mining rate (/m)' },
  { key: 'profit', label: 'PROFIT', title: 'Order by live auto-sell profit rate ($/m; $0 while stocking)' },
  { key: 'stock', label: 'STOCK', title: 'Order by current element stockpile count' },
  { key: 'mw', label: 'MW', title: 'Order by power draw (MW)' },
];

export interface ElementLedgerGroup {
  el: ElementDef;
  site: SiteDef;
  rigs: OwnedRig[];
}

interface ProductionLedgerProps {
  state: GameState;
  elementGroups: ElementLedgerGroup[];
  visibleRigCount: number;
  fleetSectorFilter: 'all' | SectorId;
  onSelectSectorFilter: (filter: 'all' | SectorId) => void;
  fleetUpgradeFilter: FleetUpgradeFilter;
  onSelectUpgradeFilter: (filter: FleetUpgradeFilter) => void;
  upgradeFilterCounts: {
    all: number;
    upgradeable: number;
    maxed: number;
  };
  sortKey: RigSortKey;
  sortDir: RigSortDir;
  onSelectSortKey: (key: RigSortKey) => void;
  onToggleSortDir: () => void;
  expandedElements: Record<string, boolean>;
  onToggleElementExpanded: (symbol: string) => void;
  onSetAllExpanded: (expanded: boolean) => void;
  openConfigRigs: Record<string, boolean>;
  openUpgradeRigs: Record<string, boolean>;
  selectedModuleSlot: Record<string, number>;
  onToggleRigConfig: (rigId: string) => void;
  onToggleRigUpgrade: (rigId: string) => void;
  onSelectModuleSlot: (rigId: string, slotIdx: number) => void;
  rigFocus: { rigId: string; siteId: SiteId; nonce: number } | null;
  isBrownout: boolean;
  onBoostRig: (rigId: string) => void;
  onSellRig: (rigId: string) => void;
  onToggleRigAutoSell: (rigId: string) => void;
  onSetRigAutoSellThreshold: (rigId: string, threshold: number) => void;
  onEquipRigModule: (rigId: string, slotIndex: number, moduleId: CompoundId | null) => void;
  onLevelUpRig: (rigId: string) => void;
  onInspectElement: (symbol: string) => void;
  onInspectRequirement: (symbol: string) => void;
  onGoToFoundry: () => void;
}

function formatRate(perMin: number): string {
  if (perMin >= 100) return `${Math.round(perMin)}/m`;
  if (perMin >= 10) return `${perMin.toFixed(1)}/m`;
  return `${perMin.toFixed(2)}/m`;
}

function formatProfitRate(perMin: number): string {
  if (perMin <= 0) return '$0/m';
  if (perMin < 10) return `$${perMin.toFixed(1)}/m`;
  return `${formatCash(Math.round(perMin))}/m`;
}

function GreenCheckTick({
  className = 'w-4 h-4 shrink-0',
  title = 'All upgrades complete',
}: {
  className?: string;
  title?: string;
}) {
  return (
    <span className="inline-flex items-center shrink-0" title={title}>
      <svg
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className={className}
        aria-label={title}
      >
        <rect x="0" y="0" width="12" height="12" fill="#0c4a1c" />
        <rect x="1" y="1" width="10" height="10" fill="#2fd657" />
        <rect x="2" y="6" width="2" height="2" fill="#ffffff" />
        <rect x="4" y="8" width="2" height="2" fill="#ffffff" />
        <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
        <rect x="8" y="4" width="2" height="2" fill="#ffffff" />
        <rect x="9" y="2" width="1" height="2" fill="#ffffff" />
      </svg>
    </span>
  );
}

/**
 * Minimal 3-light pixel LED strip for Foundry Gear Slots:
 * - Solid bright green: slot taken (module equipped)
 * - Hollow bright amber/gold frame: slot unlocked & available (empty)
 * - Dim recessed slate: slot locked (not yet unlocked by rig level)
 */
function FoundrySlotLights({
  taken,
  available,
  className = 'w-[29px] h-[11px] shrink-0',
  title,
}: {
  taken: number;
  available: number;
  className?: string;
  title?: string;
}) {
  const clampedTaken = Math.max(0, Math.min(3, taken));
  const clampedAvailable = Math.max(0, Math.min(3 - clampedTaken, available));
  const states: ('taken' | 'available' | 'locked')[] = [0, 1, 2].map((i) =>
    i < clampedTaken
      ? 'taken'
      : i < clampedTaken + clampedAvailable
      ? 'available'
      : 'locked'
  );
  const label =
    title ??
    `Foundry slots: ${clampedTaken} taken, ${clampedAvailable} empty, ${3 - clampedTaken - clampedAvailable} locked`;

  return (
    <span className="inline-flex items-center shrink-0" title={label}>
      <svg
        viewBox="0 0 29 11"
        shapeRendering="crispEdges"
        className={className}
        aria-label={label}
      >
        {/* Recessed dark metallic bezel */}
        <rect x="0" y="0" width="29" height="11" fill="#101820" />
        <rect x="1" y="1" width="27" height="9" fill="#1b2836" />

        {states.map((st, idx) => {
          const x = 2 + idx * 9;
          if (st === 'taken') {
            // Solid glowing emerald LED (installed)
            return (
              <g key={idx}>
                <rect x={x} y="2" width="7" height="7" fill="#0c5220" />
                <rect x={x + 1} y="3" width="5" height="5" fill="#34dc60" />
                <rect x={x + 1} y="3" width="2" height="2" fill="#b8ffd0" />
              </g>
            );
          }
          if (st === 'available') {
            // Bright hollow amber/gold socket (unlocked & empty)
            return (
              <g key={idx}>
                <rect x={x} y="2" width="7" height="7" fill="#f5b822" />
                <rect x={x} y="2" width="7" height="1" fill="#fff099" />
                <rect x={x} y="2" width="1" height="7" fill="#fff099" />
                <rect x={x + 2} y="4" width="3" height="3" fill="#15202c" />
              </g>
            );
          }
          // Unlit dark slate lamp (locked)
          return (
            <g key={idx}>
              <rect x={x} y="2" width="7" height="7" fill="#121b24" />
              <rect x={x + 1} y="3" width="5" height="5" fill="#2c3d4f" />
              <rect x={x + 1} y="3" width="1" height="1" fill="#425870" />
            </g>
          );
        })}
      </svg>
    </span>
  );
}

export function ProductionLedger({
  state,
  elementGroups,
  visibleRigCount,
  fleetSectorFilter,
  onSelectSectorFilter,
  fleetUpgradeFilter,
  onSelectUpgradeFilter,
  upgradeFilterCounts,
  sortKey,
  sortDir,
  onSelectSortKey,
  onToggleSortDir,
  expandedElements,
  onToggleElementExpanded,
  onSetAllExpanded,
  openConfigRigs,
  openUpgradeRigs,
  selectedModuleSlot,
  onToggleRigConfig,
  onToggleRigUpgrade,
  onSelectModuleSlot,
  rigFocus,
  isBrownout,
  onBoostRig,
  onSellRig,
  onToggleRigAutoSell,
  onSetRigAutoSellThreshold,
  onEquipRigModule,
  onLevelUpRig,
  onInspectElement,
  onInspectRequirement,
  onGoToFoundry,
}: ProductionLedgerProps) {
  const [confirmSellRigId, setConfirmSellRigId] = useState<string | null>(null);
  const anyElementExpanded = elementGroups.some((g) => Boolean(expandedElements[g.el.symbol]));
  const anyElementCollapsed = elementGroups.some((g) => !expandedElements[g.el.symbol]);

  return (
    <>
      {/* Production Ledger Header, Sort Controls & Filters */}
      {state.rigs.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="font-pixel text-[9px] text-[#ffe066] drop-shadow-[1px_1px_0_#0d151e]">
                PRODUCTION LEDGER
              </div>
              <div className="font-pixel text-[7px] text-[#b9cde0] drop-shadow-[1px_1px_0_#0d151e] mt-0.5">
                {elementGroups.length} ELEMENT{elementGroups.length === 1 ? '' : 'S'} •{' '}
                {visibleRigCount} RIG{visibleRigCount === 1 ? '' : 'S'}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {anyElementExpanded && (
                <button
                  type="button"
                  onClick={() => onSetAllExpanded(false)}
                  className="retro-btn retro-btn-cream px-2 py-1 text-[7px]"
                >
                  COLLAPSE ALL ▲
                </button>
              )}
              {anyElementCollapsed && (
                <button
                  type="button"
                  onClick={() => onSetAllExpanded(true)}
                  className="retro-btn retro-btn-gold px-2 py-1 text-[7px]"
                >
                  EXPAND ALL ▾
                </button>
              )}
            </div>
          </div>

          {/* Sort Controls Bar */}
          {state.rigs.length > 1 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-pixel text-[7px] text-[#b9cde0] mr-0.5 drop-shadow-[1px_1px_0_#0d151e]">
                SORT:
              </span>
              {SORT_OPTIONS.map((opt) => {
                const active = sortKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    title={opt.title}
                    onClick={() => onSelectSortKey(opt.key)}
                    className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                      active
                        ? 'bg-[#ffe066] text-[#182028] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                        : 'bg-[#233345] text-[#d5e3f2] hover:bg-[#2d4157]'
                    }`}
                  >
                    {opt.label}
                    {active ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onToggleSortDir}
                title={sortDir === 'asc' ? 'Switch to descending order' : 'Switch to ascending order'}
                className="px-2 py-1 border-2 border-[#182028] bg-[#f8f7ee] text-[#182028] font-pixel text-[7px] cursor-pointer hover:bg-[#e7e5d6]"
              >
                {sortDir === 'asc' ? '▲ ASC' : '▼ DESC'}
              </button>
            </div>
          )}

          {/* Fully-Upgraded (Green Check) Filter Bar */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="font-pixel text-[7px] text-[#b9cde0] mr-0.5 drop-shadow-[1px_1px_0_#0d151e]">
              UPGRADES:
            </span>
            <button
              type="button"
              aria-pressed={fleetUpgradeFilter === 'all'}
              title="Show all elements regardless of rig upgrade level"
              onClick={() => onSelectUpgradeFilter('all')}
              className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                fleetUpgradeFilter === 'all'
                  ? 'bg-[#2968b8] text-white'
                  : 'bg-[#f8f7ee] text-[#182028]'
              }`}
            >
              ALL ({upgradeFilterCounts.all})
            </button>
            <button
              type="button"
              aria-pressed={fleetUpgradeFilter === 'upgradeable'}
              title="Hide fully upgraded (green check) elements — show only elements with rigs that can still be upgraded"
              onClick={() => onSelectUpgradeFilter('upgradeable')}
              className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                fleetUpgradeFilter === 'upgradeable'
                  ? 'bg-[#c98718] text-white'
                  : 'bg-[#fff2c2] text-[#5a3700]'
              }`}
            >
              NOT MAXED ({upgradeFilterCounts.upgradeable})
            </button>
            <button
              type="button"
              aria-pressed={fleetUpgradeFilter === 'maxed'}
              title="Show only fully upgraded elements where every rig is at max level (green check)"
              onClick={() => onSelectUpgradeFilter('maxed')}
              className={`inline-flex items-center gap-1 px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                fleetUpgradeFilter === 'maxed'
                  ? 'bg-[#1c8a3b] text-white'
                  : 'bg-[#d8f5de] text-[#0f471e]'
              }`}
            >
              <GreenCheckTick className="w-2.5 h-2.5 shrink-0" title="Fully upgraded" />
              MAXED ({upgradeFilterCounts.maxed})
            </button>
          </div>

          {state.rigs.length >= 5 && (
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => onSelectSectorFilter('all')}
                className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                  fleetSectorFilter === 'all'
                    ? 'bg-[#2968b8] text-white'
                    : 'bg-[#f8f7ee] text-[#182028]'
                }`}
              >
                ALL ({new Set(state.rigs.map((r) => r.targetSymbol)).size})
              </button>
              {SECTORS.map((sec) => {
                const secEls = new Set(
                  state.rigs
                    .filter((r) => SITE_BY_ID[r.siteId]?.sector === sec.id)
                    .map((r) => r.targetSymbol)
                );
                if (secEls.size === 0) return null;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectSectorFilter(sec.id)}
                    className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                      fleetSectorFilter === sec.id
                        ? 'bg-[#2968b8] text-white'
                        : 'bg-[#f8f7ee] text-[#182028]'
                    }`}
                  >
                    {sec.shortLabel} ({secEls.size})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Empty Filter State */}
      {state.rigs.length > 0 && elementGroups.length === 0 && (
        <div className="retro-box p-4 text-center space-y-2.5">
          <div className="text-base text-[#3a4a5a] leading-snug">
            {fleetUpgradeFilter === 'maxed'
              ? 'No elements in this sector have all rigs fully upgraded yet.'
              : fleetUpgradeFilter === 'upgradeable'
              ? 'All elements in this sector already have fully upgraded rigs!'
              : 'No elements match the active filters.'}
          </div>
          <button
            type="button"
            onClick={() => onSelectUpgradeFilter('all')}
            className="retro-btn retro-btn-cream px-3 py-1.5 text-[8px]"
          >
            SHOW ALL ELEMENTS
          </button>
        </div>
      )}

      {/* Element-First Production Ledger Cards */}
      {elementGroups.map(({ el, site, rigs }) => {
        const isExpanded = Boolean(expandedElements[el.symbol]);
        const isAccel = isAcceleratorSite(site.id);
        const isOverheated = isAccel && state.acceleratorOverheated;
        const meta = CATEGORY_META[el.category];
        const isDiscovered = state.discovered.includes(el.symbol);
        const ownedStock = state.inventory[el.symbol] ?? 0;

        let totalPowerMW = 0;
        let totalRatePerMin = 0;
        let totalProfitPerMin = 0;
        let totalUnlockedSlots = 0;
        let totalEquippedSlots = 0;
        let activeAutoSellCount = 0;
        let stockingCount = 0;
        const activeThresholds: number[] = [];
        const stockTargets: number[] = [];
        let anyAffordableUpgrade = false;
        let allRigsMaxed = true;
        let leadRig = rigs[0];
        let leadPct = -1;

        for (const rig of rigs) {
          const rigMods = getRigActiveModules(rig);
          totalUnlockedSlots += getRigModuleSlotCount(rig.level);
          totalEquippedSlots += rigMods.length;
          const pMW = getRigPowerMW(state, rig);
          const rRate = getElementMiningRatePerMin(
            state,
            rig.siteId,
            rig.level,
            rig.targetSymbol,
            rigMods
          );
          const cycleSec = getRigCycleSec(state, rig);
          const pct = Math.min(100, Math.max(0, (rig.progressSec / cycleSec) * 100));
          if (pct > leadPct) {
            leadPct = pct;
            leadRig = rig;
          }
          totalPowerMW += pMW;
          totalRatePerMin += rRate;
          totalProfitPerMin += getRigAutoSellProfitPerMin(state, rig);

          if (rig.level < site.maxLevel) {
            allRigsMaxed = false;
            const upgCost = getEffectiveRigLevelUpCost(state, rig.siteId, rig.level + 1);
            if (canAffordCost(state, upgCost)) {
              anyAffordableUpgrade = true;
            }
          }

          if (rig.autoSell) {
            const thresh = getRigAutoSellThreshold(rig);
            if (thresh > 0 && ownedStock < thresh) {
              stockingCount += 1;
              stockTargets.push(thresh);
            } else {
              activeAutoSellCount += 1;
              activeThresholds.push(thresh);
            }
          }
        }

        const totalEmptySlots = Math.max(0, totalUnlockedSlots - totalEquippedSlots);
        const shownUnlockedLights = Math.min(3, totalUnlockedSlots);
        const takenLights =
          totalEquippedSlots === 0
            ? 0
            : totalEmptySlots === 0
            ? shownUnlockedLights
            : Math.min(
                shownUnlockedLights - 1,
                Math.max(1, Math.round((totalEquippedSlots / totalUnlockedSlots) * shownUnlockedLights))
              );
        const availableLights = Math.max(0, shownUnlockedLights - takenLights);
        const slotLightsTitle = `Foundry slots: ${totalEquippedSlots}/${totalUnlockedSlots} taken (${totalEmptySlots} empty)`;

        const leadBoostCost = getRigBoostCost(state, leadRig);
        const canBoostLead = isOverheated || state.cash >= leadBoostCost;

        let statusLabel = 'STORING';
        let statusClass = 'bg-[#dfe6ee] border-[#586a7c] text-[#2b3b4c]';
        if (isOverheated) {
          statusLabel = 'OVERHEAT!';
          statusClass = 'bg-[#ffe0e3] border-[#cc2936] text-[#9c1a25]';
        } else if (activeAutoSellCount > 0 && stockingCount > 0) {
          statusLabel = 'AUTO + STOCK';
          statusClass = 'bg-[#fff2c2] border-[#99610b] text-[#6b4200]';
        } else if (activeAutoSellCount > 0) {
          const minT = activeThresholds.length > 0 ? Math.min(...activeThresholds) : 0;
          statusLabel = minT > 0 ? `AUTO >${formatCount(minT)}` : 'AUTO $';
          statusClass = 'bg-[#1c8a3b] border-[#0c4a1c] text-white';
        } else if (stockingCount > 0) {
          const target = Math.max(...stockTargets);
          statusLabel = `STOCK ${formatCount(ownedStock)}/${formatCount(target)}`;
          statusClass = 'bg-[#c98718] border-[#6b4400] text-white';
        }

        return (
          <div key={el.symbol} className="retro-box p-2.5">
            {/* Minimal Element-First Row */}
            <div
              onClick={() => onToggleElementExpanded(el.symbol)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleElementExpanded(el.symbol);
                }
              }}
              className="flex items-stretch gap-2.5 cursor-pointer"
            >
              {/* Left: Tappable Element Pixel Art Tile + Live Stockpile */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectElement(el.symbol);
                }}
                title={`Inspect ${el.name} (${el.symbol}) — Stock: ${ownedStock}`}
                style={{
                  backgroundColor: meta.bg,
                  borderColor: meta.border,
                }}
                className="relative w-14 h-14 sm:w-16 sm:h-16 border-3 shrink-0 shadow-[2px_2px_0_#182028] overflow-hidden cursor-pointer active:translate-y-0.5"
              >
                <ElementArt64
                  symbol={el.symbol}
                  discovered={isDiscovered}
                  className="w-full h-full"
                />
                <span className="absolute top-0 left-0 px-1 py-0.5 bg-[#182028]/85 font-pixel text-[7px] leading-none text-white">
                  {el.symbol}
                </span>
                <span className="absolute top-0 right-0 px-1 py-0.5 bg-[#182028]/75 font-mono text-[9px] font-bold leading-none text-[#c6dcf2]">
                  {el.z}
                </span>
                <span className="absolute bottom-0 right-0 px-1 py-0.5 bg-[#182028]/90 font-mono text-[11px] font-bold leading-none text-[#ffe066]">
                  {formatCount(ownedStock)}
                </span>
              </button>

              {/* Center: Name, Combined Rate, Slim Progress Pipe, Status Pill & Quiet Fleet Summary */}
              <div className="min-w-0 flex-1 flex flex-col justify-between gap-1">
                <div className="flex items-baseline justify-between gap-1.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] truncate">
                      {el.name.toUpperCase()}
                    </h3>
                    {allRigsMaxed && (
                      <GreenCheckTick
                        className="w-3.5 h-3.5 shrink-0"
                        title={`All rigs mining ${el.name} are maxed (Lv.${site.maxLevel})`}
                      />
                    )}
                    {!isDiscovered && (
                      <span className="px-1 py-0.5 bg-[#cc2936] text-white font-pixel text-[6px] shrink-0">
                        NEW
                      </span>
                    )}
                  </div>
                  <span
                    title={`Mining rate: ${formatRate(totalRatePerMin)} • Auto-sell profit: ${formatProfitRate(totalProfitPerMin)}`}
                    className={`font-bold text-base sm:text-lg leading-none shrink-0 ${
                      sortKey === 'profit'
                        ? totalProfitPerMin > 0
                          ? 'text-[#99610b]'
                          : 'text-[#7a8a9a]'
                        : 'text-[#2968b8]'
                    }`}
                  >
                    {sortKey === 'profit'
                      ? formatProfitRate(totalProfitPerMin)
                      : formatRate(totalRatePerMin)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="gauge-track flex-1 !h-3">
                    <div
                      className={
                        isOverheated
                          ? 'gauge-fill-red'
                          : isBrownout
                          ? 'gauge-fill-yellow'
                          : 'gauge-fill-green'
                      }
                      style={{
                        width: `${Math.round(isOverheated ? state.acceleratorHeat : leadPct)}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`px-1.5 py-0.5 border font-pixel text-[6px] leading-none shrink-0 ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#506070] leading-tight">
                  <span className="truncate">
                    {rigs.length}× {site.shortName}
                  </span>
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    • <BoltIcon className="w-3.5 h-3.5 shrink-0" />
                    {totalPowerMW} MW
                  </span>
                  {anyAffordableUpgrade && (
                    <span className="px-1 py-0.5 bg-[#fff3cd] border border-[#99610b] font-pixel text-[6px] text-[#7a4b00] leading-none shrink-0">
                      ▲ UPGRADE
                    </span>
                  )}
                </div>
              </div>

              {/* Right: Compact Boost + Expand Chevron */}
              <div className="shrink-0 flex flex-col items-end justify-between gap-1.5">
                <button
                  type="button"
                  disabled={!canBoostLead}
                  onClick={(e) => {
                    e.stopPropagation();
                    onBoostRig(leadRig.id);
                  }}
                  title={
                    isOverheated
                      ? 'Vent Cyclotron Core Heat (Free)'
                      : `Boost ${site.shortName} #${leadRig.rigNumber} (${formatCash(leadBoostCost)})`
                  }
                  className={`retro-btn px-2 py-1 text-[7px] leading-tight flex-col !gap-0 ${
                    isOverheated
                      ? 'retro-btn-red'
                      : canBoostLead
                      ? 'retro-btn-gold'
                      : 'retro-btn-cream'
                  }`}
                >
                  <span>{isOverheated ? 'VENT' : 'BOOST'}</span>
                  {!isOverheated && (
                    <span className="font-mono text-[10px] font-bold opacity-90">
                      {formatCash(leadBoostCost)}
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <FoundrySlotLights
                    taken={takenLights}
                    available={availableLights}
                    title={slotLightsTitle}
                  />
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? `Collapse ${el.name} rigs` : `Expand ${el.name} rigs`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleElementExpanded(el.symbol);
                    }}
                    className="px-2 py-0.5 border border-[#586a7c] bg-[#e7e5d6] text-[#182028] font-pixel text-[7px] leading-none cursor-pointer"
                  >
                    {isExpanded ? '▲' : '▾'}
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Dark Recessed Rig Roster */}
            {isExpanded && (
              <div className="mt-2.5 retro-screen p-2 space-y-2">
                {rigs.map((rig) => {
                  const activeModules = getRigActiveModules(rig);
                  const rigSlots = getRigModules(rig);
                  const slotCount = getRigModuleSlotCount(rig.level);
                  const cycleSec = getRigCycleSec(state, rig);
                  const ratePerMin = getElementMiningRatePerMin(
                    state,
                    rig.siteId,
                    rig.level,
                    rig.targetSymbol,
                    activeModules
                  );
                  const pct = Math.min(100, Math.max(0, (rig.progressSec / cycleSec) * 100));
                  const powerMW = getRigPowerMW(state, rig);
                  const mwCutPct = Math.round((1 - getRigLevelPowerFactor(rig.level)) * 100);
                  const heatGenPerSec = isAccel ? getRigHeatGenPerSec(state, rig) : 0;
                  const unitPrice = getElementMarketPrice(state, el.symbol);
                  const autoSellOn = Boolean(rig.autoSell);
                  const autoSellThreshold = getRigAutoSellThreshold(rig);
                  const isAccumulatingForTarget =
                    autoSellOn && autoSellThreshold > 0 && ownedStock < autoSellThreshold;
                  const isActivelyAutoSelling = autoSellOn && !isAccumulatingForTarget;
                  const estCashPerMin =
                    ratePerMin * unitPrice * getRigModulesAutoSellMultiplier(activeModules);

                  const isMax = rig.level >= site.maxLevel;
                  const nextLevel = rig.level + 1;
                  const nextCost = !isMax
                    ? getEffectiveRigLevelUpCost(state, rig.siteId, nextLevel)
                    : null;
                  const canLevelUp = nextCost ? canAffordCost(state, nextCost) : false;
                  const nextPowerMW = !isMax
                    ? getRigPowerMWForLevel(state, rig.siteId, nextLevel, activeModules)
                    : powerMW;
                  const nextHeatGenPerSec =
                    !isMax && isAccel
                      ? getRigHeatGenForLevel(state, rig.siteId, nextLevel, activeModules)
                      : heatGenPerSec;
                  const nextSlotCount = !isMax ? getRigModuleSlotCount(nextLevel) : slotCount;
                  const nextUnlocksSlot = !isMax && nextSlotCount > slotCount;

                  const configOpen = Boolean(openConfigRigs[rig.id]);
                  const upgradeOpen = Boolean(openUpgradeRigs[rig.id]) && !isMax;
                  const boostCost = getRigBoostCost(state, rig);
                  const canBoost = isOverheated || state.cash >= boostCost;

                  return (
                    <div
                      key={rig.id}
                      id={`rig-card-${rig.id}`}
                      className={`p-2 bg-[#1f2f40] border-2 scroll-mt-28 space-y-1.5 ${
                        rigFocus?.rigId === rig.id
                          ? 'border-[#ffe066] ring-2 ring-[#ffe066]'
                          : 'border-[#334961]'
                      }`}
                    >
                      {/* Compact Rig Mini-Bar Header */}
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 border-2 border-[#101820] bg-[#e7e5d6] shrink-0 overflow-hidden">
                          <SitePixelIcon
                            siteId={rig.siteId}
                            className={`w-full h-full ${isOverheated ? '' : 'sprite-bob'}`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="font-pixel text-[8px] text-[#f4f6f0]">
                              {site.shortName} #{rig.rigNumber}
                            </span>
                            <span
                              title={
                                mwCutPct > 0
                                  ? `Lv.${rig.level} (-${mwCutPct}% Base MW • ${slotCount} gear slots)`
                                  : `Lv.${rig.level} (${slotCount} gear slot)`
                              }
                              className={`px-1 py-0.5 border font-pixel text-[6px] ${
                                isMax
                                  ? 'bg-[#166630] border-[#4ce07a] text-[#d6ffe2]'
                                  : 'bg-[#2b425c] border-[#5f7e9e] text-[#dceeff]'
                              }`}
                            >
                              {isMax ? `✓ LV.${rig.level} MAX` : `LV.${rig.level}`}
                            </span>
                            <span className="inline-flex items-center gap-1 px-1 py-0.5 bg-[#152230] border border-[#455e78] font-pixel text-[6px] text-[#b9d4ee]">
                              <FoundrySlotLights
                                taken={activeModules.length}
                                available={slotCount - activeModules.length}
                                className="w-[23px] h-[9px] shrink-0"
                                title={`Foundry slots: ${activeModules.length}/${slotCount} taken (${slotCount - activeModules.length} empty)`}
                              />
                              <span>
                                {activeModules.length}/{slotCount}
                              </span>
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#a8c2dc] mt-0.5">
                            <span className="text-[#62e37d] font-bold">
                              {formatRate(ratePerMin)}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              <BoltIcon className="w-3 h-3 shrink-0" />
                              {powerMW} MW
                            </span>
                            {isAccel && (
                              <span className="text-[#ff8a9b]">
                                Heat {heatGenPerSec.toFixed(1)}/s
                              </span>
                            )}
                            {activeModules.length > 0 && (
                              <span className="text-[#ffe066]">
                                [{activeModules
                                  .map((m) => COMPOUND_BY_ID[m]?.formula ?? m)
                                  .join(', ')}]
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Slim Individual Progress Pipe + Quick Controls */}
                      <div className="flex items-center gap-2">
                        <div className="gauge-track flex-1 !h-2.5">
                          <div
                            className={
                              isOverheated
                                ? 'gauge-fill-red'
                                : isBrownout
                                ? 'gauge-fill-yellow'
                                : 'gauge-fill-green'
                            }
                            style={{
                              width: `${Math.round(isOverheated ? state.acceleratorHeat : pct)}%`,
                            }}
                          />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={!canBoost}
                            onClick={() => onBoostRig(rig.id)}
                            title={
                              isOverheated
                                ? 'Vent Cyclotron Heat (Free)'
                                : `Boost #${rig.rigNumber} (${formatCash(boostCost)})`
                            }
                            className={`retro-btn px-1.5 py-1 text-[6px] ${
                              isOverheated
                                ? 'retro-btn-red'
                                : canBoost
                                ? 'retro-btn-green'
                                : 'retro-btn-cream'
                            }`}
                          >
                            {isOverheated ? 'VENT' : `⚡${formatCash(boostCost)}`}
                          </button>

                          {!isMax && (
                            <button
                              type="button"
                              aria-expanded={upgradeOpen}
                              onClick={() => onToggleRigUpgrade(rig.id)}
                              className={`retro-btn px-1.5 py-1 text-[6px] ${
                                upgradeOpen
                                  ? 'retro-btn-blue'
                                  : canLevelUp
                                  ? 'retro-btn-gold'
                                  : 'retro-btn-cream'
                              }`}
                            >
                              {upgradeOpen
                                ? `LV.${nextLevel} ▲`
                                : nextUnlocksSlot
                                ? `LV.${nextLevel} +⚙`
                                : `LV.${nextLevel}`}
                            </button>
                          )}

                          <button
                            type="button"
                            aria-expanded={configOpen}
                            onClick={() => {
                              setConfirmSellRigId(null);
                              onToggleRigConfig(rig.id);
                            }}
                            title="Rig Config: Auto-Sell, Foundry Gear & Sell Rig"
                            className={`retro-btn px-2 py-1 text-[6px] ${
                              configOpen ? 'retro-btn-blue' : 'retro-btn-cream'
                            }`}
                          >
                            ⚙{configOpen ? ' ▲' : ''}
                          </button>
                        </div>
                      </div>

                      {/* Inline Upgrade Drawer */}
                      {upgradeOpen && nextCost && (
                        <div className="mt-1.5 p-2 bg-[#f2f0e4] border-2 border-[#182028] text-[#182028] space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-[#506070]">
                            <span>
                              Lv.{nextLevel}:{' '}
                              <strong className="text-[#1c8a3b]">
                                {powerMW} MW → {nextPowerMW} MW
                              </strong>{' '}
                              (-12% base MW)
                              {isAccel && (
                                <>
                                  {' '}
                                  • Heat{' '}
                                  <strong className="text-[#2968b8]">
                                    {heatGenPerSec.toFixed(1)} → {nextHeatGenPerSec.toFixed(1)}/s
                                  </strong>
                                </>
                              )}
                            </span>
                            {nextUnlocksSlot && (
                              <span className="px-1.5 py-0.5 bg-[#d8f5de] border border-[#0c4a1c] text-[#04240d] font-pixel text-[6px]">
                                ★ SLOT #{nextSlotCount}
                              </span>
                            )}
                          </div>
                          <CostPills
                            cost={nextCost}
                            state={state}
                            onInspectElement={onInspectRequirement}
                          />
                          <button
                            type="button"
                            disabled={!canLevelUp}
                            onClick={() => onLevelUpRig(rig.id)}
                            className={`retro-btn w-full py-1.5 text-[8px] ${
                              canLevelUp ? 'retro-btn-gold' : 'retro-btn-cream'
                            }`}
                          >
                            {nextUnlocksSlot
                              ? `UPGRADE TO LV.${nextLevel} (+FOUNDRY SLOT #${nextSlotCount}!)`
                              : `UPGRADE TO LV.${nextLevel} (-MW${isAccel ? ' • -HEAT' : ''})`}
                          </button>
                        </div>
                      )}

                      {/* Inline Mining Config Drawer (Locked Element + Auto-Sell + 3-Slot Foundry Gear + Sell Rig) */}
                      {configOpen && (
                        <div className="mt-1.5 p-2.5 bg-[#dcd8c6] border-2 border-[#182028] text-[#182028] space-y-2.5">
                          <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#182028]/25">
                            <span className="font-pixel text-[8px] text-[#182028]">
                              RIG CONFIG • {site.shortName.toUpperCase()} #{rig.rigNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmSellRigId(null);
                                onToggleRigConfig(rig.id);
                              }}
                              className="font-pixel text-[7px] text-[#2968b8] underline cursor-pointer"
                            >
                              CLOSE ▲
                            </button>
                          </div>

                          {/* Locked Assigned Element Summary */}
                          <div className="retro-screen px-2.5 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0 leading-tight">
                              <div className="font-pixel text-[7px] text-[#ffe066]">
                                🔒 LOCKED SEAM: {el.symbol} — {el.name.toUpperCase()}
                              </div>
                              <div className="text-xs text-[#a8c0d8] mt-0.5">
                                Permanently tuned to {el.name}. Buy another rig in Shop or sell this
                                rig below to switch elements.
                              </div>
                            </div>
                            <span
                              style={{
                                backgroundColor: meta.bg,
                                borderColor: meta.border,
                                color: meta.text,
                              }}
                              className="px-2 py-1 border-2 font-pixel text-[8px] shrink-0"
                            >
                              {el.symbol}
                            </span>
                          </div>

                          {/* Per-Rig Auto-Sell Toggle & Target Threshold Strip */}
                          <div
                            className={`px-2.5 py-2 border-2 border-[#182028] space-y-2 ${
                              isActivelyAutoSelling
                                ? 'bg-[#fff5cc]'
                                : isAccumulatingForTarget
                                ? 'bg-[#e6f2ff]'
                                : 'bg-[#f2f0e4]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0 leading-tight">
                                <div
                                  className={`font-pixel text-[7px] ${
                                    isActivelyAutoSelling
                                      ? 'text-[#7a4b00]'
                                      : isAccumulatingForTarget
                                      ? 'text-[#1b4e8a]'
                                      : 'text-[#506070]'
                                  }`}
                                >
                                  {isActivelyAutoSelling
                                    ? autoSellThreshold > 0
                                      ? `$ AUTO-SELL ACTIVE (KEEP ${autoSellThreshold})`
                                      : '$ AUTO-SELL ACTIVE'
                                    : isAccumulatingForTarget
                                    ? `⏳ STOCKING TO ${autoSellThreshold} (${ownedStock}/${autoSellThreshold})`
                                    : 'AUTO-SELL HARVEST'}
                                </div>
                                <div className="text-sm text-[#182028]">
                                  {isActivelyAutoSelling ? (
                                    <>
                                      Sells {el.symbol} at{' '}
                                      <strong className="text-[#99610b]">
                                        {formatCash(unitPrice)}
                                      </strong>
                                      /ea (~{formatCash(estCashPerMin)}/m)
                                    </>
                                  ) : isAccumulatingForTarget ? (
                                    <>
                                      Need <strong>{autoSellThreshold - ownedStock}</strong> more{' '}
                                      {el.symbol}, then sells at{' '}
                                      <strong className="text-[#99610b]">
                                        {formatCash(unitPrice)}
                                      </strong>
                                      /ea
                                    </>
                                  ) : (
                                    <>
                                      Storing {el.symbol} • Market:{' '}
                                      <strong className="text-[#506070]">
                                        {formatCash(unitPrice)}
                                      </strong>
                                      /ea
                                    </>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={autoSellOn}
                                onClick={() => onToggleRigAutoSell(rig.id)}
                                className={`retro-btn px-2.5 py-1.5 text-[8px] shrink-0 ${
                                  autoSellOn ? 'retro-btn-gold' : 'retro-btn-cream'
                                }`}
                              >
                                {autoSellOn ? 'AUTO-SELL: ON' : 'AUTO-SELL: OFF'}
                              </button>
                            </div>

                            {autoSellOn && (
                              <div className="pt-1.5 border-t border-[#182028]/25 flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-pixel text-[7px] text-[#182028]">
                                  SELL ABOVE STOCK:
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {AUTO_SELL_PRESETS.map((preset) => {
                                    const active = autoSellThreshold === preset;
                                    return (
                                      <button
                                        key={preset}
                                        type="button"
                                        onClick={() => onSetRigAutoSellThreshold(rig.id, preset)}
                                        className={`px-1.5 py-0.5 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                                          active
                                            ? 'bg-[#2968b8] text-white'
                                            : 'bg-[#f8f7ee] text-[#182028]'
                                        }`}
                                      >
                                        {preset === 0 ? '0 (ALL)' : preset}
                                      </button>
                                    );
                                  })}
                                  <input
                                    type="number"
                                    min={0}
                                    max={999999}
                                    inputMode="numeric"
                                    aria-label={`Auto-sell stockpile target for ${site.name} #${rig.rigNumber}`}
                                    value={autoSellThreshold}
                                    onChange={(e) => {
                                      const raw = e.target.value;
                                      if (raw === '') {
                                        onSetRigAutoSellThreshold(rig.id, 0);
                                        return;
                                      }
                                      const parsed = Number.parseInt(raw, 10);
                                      if (!Number.isNaN(parsed)) {
                                        onSetRigAutoSellThreshold(rig.id, parsed);
                                      }
                                    }}
                                    className="w-16 px-1.5 py-0.5 bg-white border-2 border-[#182028] font-mono text-sm font-bold text-[#182028] text-right"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* 3-Slot Foundry Gear Rack */}
                          {(() => {
                            const firstEmptyIdx = rigSlots.findIndex((s) => s === null);
                            const storedSel = selectedModuleSlot[rig.id];
                            const activeSlotIdx =
                              storedSel !== undefined && storedSel >= 0 && storedSel < slotCount
                                ? storedSel
                                : firstEmptyIdx !== -1
                                ? firstEmptyIdx
                                : 0;
                            const availableModules = COMPOUNDS.filter(
                              (c) => (state.compounds?.[c.id] ?? 0) > 0
                            );

                            return (
                              <div className="p-2 border-2 border-[#182028] bg-[#eef5fb] space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="font-pixel text-[8px] text-[#182028]">
                                      ⚙ FOUNDRY GEAR SLOTS ({activeModules.length}/{slotCount} USED)
                                    </div>
                                    <div className="text-xs text-[#506070] leading-tight">
                                      Stack crafted alloys — Slot 2 unlocks at Lv.3, Slot 3 at Lv.5.
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={onGoToFoundry}
                                    className="retro-btn retro-btn-blue px-2 py-1 text-[7px] shrink-0"
                                  >
                                    FOUNDRY ▸
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 gap-1.5">
                                  {[0, 1, 2].map((slotIdx) => {
                                    const unlockLv = slotIdx === 0 ? 1 : slotIdx === 1 ? 3 : 5;
                                    const isUnlocked = slotIdx < slotCount;
                                    const installedId = isUnlocked ? rigSlots[slotIdx] : null;
                                    const installedDef = installedId
                                      ? COMPOUND_BY_ID[installedId]
                                      : null;
                                    const isSelectedSlot = isUnlocked && activeSlotIdx === slotIdx;

                                    if (!isUnlocked) {
                                      return (
                                        <div
                                          key={slotIdx}
                                          className="px-2 py-1.5 border-2 border-dashed border-[#8a9cb0] bg-[#dfe6ee] flex items-center justify-between gap-2 opacity-80"
                                        >
                                          <span className="font-pixel text-[7px] text-[#506070]">
                                            🔒 SLOT #{slotIdx + 1}
                                          </span>
                                          <span className="font-pixel text-[7px] text-[#2968b8]">
                                            UNLOCKS AT LV.{unlockLv}
                                          </span>
                                        </div>
                                      );
                                    }

                                    return (
                                      <div
                                        key={slotIdx}
                                        onClick={() => onSelectModuleSlot(rig.id, slotIdx)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            onSelectModuleSlot(rig.id, slotIdx);
                                          }
                                        }}
                                        className={`px-2 py-1.5 border-2 flex items-center justify-between gap-2 cursor-pointer ${
                                          isSelectedSlot
                                            ? 'bg-[#fffbe6] border-[#2968b8] shadow-[inset_0_0_0_1px_#2968b8]'
                                            : 'bg-[#f8f7ee] border-[#182028]'
                                        }`}
                                      >
                                        {installedDef ? (
                                          <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-7 h-7 border border-[#182028] bg-[#182330] shrink-0 overflow-hidden">
                                              <CompoundPixelIcon
                                                id={installedDef.id}
                                                className="w-full h-full"
                                              />
                                            </div>
                                            <div className="min-w-0 leading-tight">
                                              <div className="font-pixel text-[7px] text-[#182028] truncate">
                                                SLOT #{slotIdx + 1}: {installedDef.name}
                                              </div>
                                              <div className="text-xs font-bold text-[#0c4a1c]">
                                                {installedDef.moduleEffect.summary}
                                              </div>
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="min-w-0 leading-tight">
                                            <div className="font-pixel text-[7px] text-[#2968b8]">
                                              {isSelectedSlot ? '▶ ' : ''}SLOT #{slotIdx + 1}: EMPTY
                                            </div>
                                            <div className="text-xs text-[#506070]">
                                              {isSelectedSlot
                                                ? 'Tap a Foundry module below to install'
                                                : 'Tap to select this slot'}
                                            </div>
                                          </div>
                                        )}

                                        {installedDef ? (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onEquipRigModule(rig.id, slotIdx, null);
                                            }}
                                            className="retro-btn retro-btn-cream px-2 py-1 text-[7px] shrink-0"
                                          >
                                            UNEQUIP
                                          </button>
                                        ) : (
                                          <span className="font-pixel text-[6px] px-1.5 py-0.5 bg-[#e7e5d6] border border-[#182028] text-[#182028] shrink-0">
                                            {isSelectedSlot ? 'ACTIVE' : 'SELECT'}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                {availableModules.length === 0 ? (
                                  <div className="text-xs text-[#506070]">
                                    No spare modules in Foundry stock — craft alloys in{' '}
                                    <strong>TOWN → FOUNDRY</strong>!
                                  </div>
                                ) : (
                                  <div className="space-y-1">
                                    <div className="font-pixel text-[6px] text-[#506070]">
                                      TAP TO INSTALL INTO SLOT #{activeSlotIdx + 1}:
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                      {availableModules.map((mod) => {
                                        const avail = state.compounds?.[mod.id] ?? 0;
                                        return (
                                          <button
                                            key={mod.id}
                                            type="button"
                                            onClick={() =>
                                              onEquipRigModule(rig.id, activeSlotIdx, mod.id)
                                            }
                                            className="p-1.5 bg-[#f8f7ee] hover:bg-[#e6faea] border-2 border-[#182028] flex items-center gap-2 text-left cursor-pointer transition-transform active:translate-y-0.5"
                                          >
                                            <div className="w-8 h-8 border border-[#182028] bg-[#182330] shrink-0 overflow-hidden">
                                              <CompoundPixelIcon
                                                id={mod.id}
                                                className="w-full h-full"
                                              />
                                            </div>
                                            <div className="min-w-0 flex-1 leading-tight">
                                              <div className="font-pixel text-[7px] text-[#182028] truncate">
                                                {mod.name} (x{avail})
                                              </div>
                                              <div className="text-xs font-bold text-[#1c8a3b]">
                                                {mod.moduleEffect.summary}
                                              </div>
                                            </div>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Decommission / Sell Rig (50% Cash Refund) */}
                          {(() => {
                            const sellRefund = getRigSellRefund(state, rig);
                            const canSell = state.rigs.length > 1;
                            const isConfirming = confirmSellRigId === rig.id;
                            return (
                              <div className="pt-2 border-t-2 border-dashed border-[#8a9cb0]">
                                {!canSell ? (
                                  <div className="px-2.5 py-2 bg-[#ece9dc] border-2 border-[#8a9cb0] text-xs text-[#506070] text-center">
                                    Cannot sell your final active rig — buy another rig first.
                                  </div>
                                ) : !isConfirming ? (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmSellRigId(rig.id)}
                                    className="retro-btn retro-btn-red w-full py-2 text-[8px]"
                                  >
                                    SELL RIG FOR +{formatCash(sellRefund)} (50% CASH VALUE)
                                  </button>
                                ) : (
                                  <div className="p-2.5 bg-[#fce0e2] border-2 border-[#cc2936] space-y-2">
                                    <div className="text-sm font-bold text-[#6e0e16] leading-snug">
                                      Sell {site.shortName} #{rig.rigNumber} (Lv.{rig.level},{' '}
                                      {el.symbol}) for{' '}
                                      <span className="text-[#1c8a3b]">
                                        +{formatCash(sellRefund)}
                                      </span>
                                      ?
                                    </div>
                                    <div className="text-xs text-[#7d1d25] leading-snug">
                                      Refunds 50% of the cash purchase price only (element costs are
                                      not refunded).
                                      {activeModules.length > 0 && (
                                        <>
                                          {' '}
                                          Your{' '}
                                          <strong>
                                            {activeModules.length} equipped Foundry module
                                            {activeModules.length === 1 ? '' : 's'}
                                          </strong>{' '}
                                          will be returned to Foundry stock.
                                        </>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setConfirmSellRigId(null)}
                                        className="retro-btn retro-btn-cream py-1.5 text-[8px]"
                                      >
                                        CANCEL
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmSellRigId(null);
                                          onSellRig(rig.id);
                                        }}
                                        className="retro-btn retro-btn-red py-1.5 text-[8px]"
                                      >
                                        CONFIRM SELL
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
