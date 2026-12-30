import { useEffect, useState } from 'react';
import { CATEGORY_META, ELEMENTS_BY_SITE, ELEMENT_BY_SYMBOL } from '../data/elements';
import { COMPOUNDS, COMPOUND_BY_ID } from '../data/foundryConfig';
import {
  SECTORS,
  SITES,
  SITE_BY_ID,
  UPGRADES,
} from '../data/gameConfig';
import {
  canAffordCost,
  getAcceleratorCoolingPerSec,
  getAcceleratorHeatGenPerSec,
  getCompatibleElements,
  getEffectiveBuyRigCost,
  getEffectiveRigLevelUpCost,
  getElementMarketPrice,
  getElementMiningRatePerMin,
  getMaxPowerMW,
  getObtainableElements,
  getPowerEfficiency,
  getRigAutoSellThreshold,
  getRigBoostCost,
  getRigCycleSec,
  getRigCycleSecForElement,
  getRigActiveModules,
  getRigHeatGenForLevel,
  getRigHeatGenPerSec,
  getRigLevelPowerFactor,
  getRigModuleSlotCount,
  getRigModules,
  getRigModulesAutoSellMultiplier,
  getRigPowerMW,
  getRigPowerMWForLevel,
  getRigsBySite,
  getUsedPowerMW,
  isAcceleratorSite,
} from '../engine/gameEngine';
import type {
  CompoundId,
  GameState,
  OwnedRig,
  SectorId,
  SiteDef,
  SiteId,
  UpgradeId,
} from '../types/game';
import { formatCash } from '../utils/format';
import { telemetry } from '../utils/telemetry';
import { CostPills } from './CostPills';
import {
  BoltIcon,
  CompoundPixelIcon,
  ElementVialIcon,
  SitePixelIcon,
  UpgradePixelIcon,
} from './PixelIcons';

const COLLAPSED_SITES_STORAGE_KEY = 'mendeleev_collapsed_sites_v1';
const AUTO_SELL_PRESETS = [0, 10, 25, 50, 100, 200, 300];

interface WorksTabProps {
  mode: 'rigs' | 'shop';
  state: GameState;
  shopFocus: { siteId: SiteId; symbol: string; nonce: number } | null;
  rigFocus: { rigId: string; siteId: SiteId; nonce: number } | null;
  onClearShopFocus: () => void;
  onClearRigFocus: () => void;
  onGoToShop: (initialSection?: 'rigs' | 'utilities') => void;
  onGoToRigs: () => void;
  onGoToFoundry: () => void;
  onBoostRig: (rigId: string) => void;
  onSelectRigTarget: (rigId: string, symbol: string) => void;
  onToggleRigAutoSell: (rigId: string) => void;
  onSetRigAutoSellThreshold: (rigId: string, threshold: number) => void;
  onEquipRigModule: (rigId: string, slotIndex: number, moduleId: CompoundId | null) => void;
  onLevelUpRig: (rigId: string) => void;
  onBuyRig: (siteId: SiteId, initialTarget: string) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onInspectElement: (symbol: string) => void;
  onInspectRequirement: (symbol: string) => void;
}

function formatRate(perMin: number): string {
  if (perMin >= 100) return `${Math.round(perMin)}/m`;
  if (perMin >= 10) return `${perMin.toFixed(1)}/m`;
  return `${perMin.toFixed(2)}/m`;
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

export function WorksTab({
  mode,
  state,
  shopFocus,
  rigFocus,
  onClearShopFocus,
  onClearRigFocus,
  onGoToShop,
  onGoToRigs,
  onGoToFoundry,
  onBoostRig,
  onSelectRigTarget,
  onToggleRigAutoSell,
  onSetRigAutoSellThreshold,
  onEquipRigModule,
  onLevelUpRig,
  onBuyRig,
  onBuyUpgrade,
  onInspectElement,
  onInspectRequirement,
}: WorksTabProps) {
  const [shopSection, setShopSection] = useState<'rigs' | 'utilities'>('rigs');
  const [shopFilter, setShopFilter] = useState<'all' | 'affordable' | SectorId>('all');
  const [showLockedShopRigs, setShowLockedShopRigs] = useState<boolean>(false);
  const [fleetSectorFilter, setFleetSectorFilter] = useState<'all' | SectorId>('all');
  const [openConfigRigs, setOpenConfigRigs] = useState<Record<string, boolean>>({});
  const [selectedModuleSlot, setSelectedModuleSlot] = useState<Record<string, number>>({});
  const [shopSelectedTarget, setShopSelectedTarget] = useState<Partial<Record<SiteId, string>>>({});
  const [collapsedSites, setCollapsedSites] = useState<Partial<Record<SiteId, boolean>>>(() => {
    try {
      const raw = localStorage.getItem(COLLAPSED_SITES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Record<SiteId, boolean>>) : {};
    } catch {
      return {};
    }
  });

  const persistCollapsedSites = (next: Partial<Record<SiteId, boolean>>) => {
    try {
      localStorage.setItem(COLLAPSED_SITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleRigConfigOpen = (rigId: string) => {
    setOpenConfigRigs((prev) => {
      const nextOpen = !prev[rigId];
      telemetry.logUserAction('toggle_rig_config', { rigId, open: nextOpen }, state);
      return { ...prev, [rigId]: nextOpen };
    });
  };

  const toggleSiteCollapsed = (siteId: SiteId) => {
    setCollapsedSites((prev) => {
      const nextCollapsed = !prev[siteId];
      telemetry.logUserAction('collapse_site_toggle', { siteId, collapsed: nextCollapsed }, state);
      const next = { ...prev, [siteId]: nextCollapsed };
      persistCollapsedSites(next);
      if (nextCollapsed) {
        setOpenConfigRigs((cur) => {
          const updated = { ...cur };
          for (const r of state.rigs) {
            if (r.siteId === siteId) delete updated[r.id];
          }
          return updated;
        });
      }
      return next;
    });
  };

  const obtainableSet = new Set(getObtainableElements(state));

  const getMissingSourceElements = (siteId: SiteId): string[] => {
    const ownedCount = getRigsBySite(state, siteId).length;
    if (ownedCount > 0) return [];
    const cost = getEffectiveBuyRigCost(state, siteId, ownedCount);
    if (!cost.elements) return [];
    return Object.entries(cost.elements)
      .filter(([sym, req]) => req > 0 && !obtainableSet.has(sym) && (state.inventory[sym] ?? 0) < req)
      .map(([sym]) => sym);
  };

  // Scroll directly to the exact rig in the full Shop list & pre-select the element
  useEffect(() => {
    if (!shopFocus || mode !== 'shop') return;
    setShopSection('rigs');
    setShopFilter('all');
    setShopSelectedTarget((prev) => ({
      ...prev,
      [shopFocus.siteId]: shopFocus.symbol,
    }));

    // If the target rig is in the collapsed Future Rigs section, auto-expand so it can scroll into view
    const ownedForFocus = getRigsBySite(state, shopFocus.siteId).length;
    if (ownedForFocus === 0) {
      const focusCost = getEffectiveBuyRigCost(state, shopFocus.siteId, 0);
      const obt = new Set(getObtainableElements(state));
      const needsUnownedRig = Object.entries(focusCost.elements ?? {}).some(
        ([sym, req]) => req > 0 && !obt.has(sym) && (state.inventory[sym] ?? 0) < req
      );
      if (needsUnownedRig) {
        setShowLockedShopRigs(true);
      }
    }

    let innerRaf = 0;
    const outerRaf = window.requestAnimationFrame(() => {
      innerRaf = window.requestAnimationFrame(() => {
        const el = document.getElementById(`shop-rig-${shopFocus.siteId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    const clearTimer = window.setTimeout(() => {
      onClearShopFocus();
    }, 3500);

    return () => {
      window.cancelAnimationFrame(outerRaf);
      window.cancelAnimationFrame(innerRaf);
      window.clearTimeout(clearTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopFocus, mode, onClearShopFocus]);

  // Expand rig type if collapsed & scroll directly to the exact owned rig card
  useEffect(() => {
    if (!rigFocus || mode !== 'rigs') return;
    setFleetSectorFilter('all');
    setCollapsedSites((prev) => {
      if (!prev[rigFocus.siteId]) return prev;
      const next = { ...prev, [rigFocus.siteId]: false };
      persistCollapsedSites(next);
      return next;
    });

    let innerRaf = 0;
    const outerRaf = window.requestAnimationFrame(() => {
      innerRaf = window.requestAnimationFrame(() => {
        const el = document.getElementById(`rig-card-${rigFocus.rigId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    const clearTimer = window.setTimeout(() => {
      onClearRigFocus();
    }, 3500);

    return () => {
      window.cancelAnimationFrame(outerRaf);
      window.cancelAnimationFrame(innerRaf);
      window.clearTimeout(clearTimer);
    };
  }, [rigFocus, mode, onClearRigFocus]);

  const usedMW = getUsedPowerMW(state);
  const maxMW = getMaxPowerMW(state);
  const powerEff = getPowerEfficiency(state);
  const isBrownout = usedMW > maxMW;

  const affordableUpgradesCount = UPGRADES.filter((u) => {
    const cur = state.upgrades[u.id];
    if (cur >= u.maxLevel) return false;
    return canAffordCost(state, u.getCost(cur + 1));
  }).length;

  const affordableShopRigsCount = SITES.filter((site) => {
    const owned = getRigsBySite(state, site.id).length;
    if (owned >= site.maxRigs) return false;
    return canAffordCost(state, getEffectiveBuyRigCost(state, site.id, owned));
  }).length;

  const hasAccelerator = state.rigs.some((r) => isAcceleratorSite(r.siteId));

  const visibleFleetRigs =
    fleetSectorFilter === 'all'
      ? state.rigs
      : state.rigs.filter((r) => SITE_BY_ID[r.siteId]?.sector === fleetSectorFilter);

  const fleetGroups = SITES.map((site) => {
    const rigs = visibleFleetRigs
      .filter((r) => r.siteId === site.id)
      .sort((a, b) => a.rigNumber - b.rigNumber);
    return { site, rigs };
  }).filter((g) => g.rigs.length > 0);

  const anyGroupCollapsed = fleetGroups.some((g) => Boolean(collapsedSites[g.site.id]));
  const anyGroupExpanded = fleetGroups.some((g) => !collapsedSites[g.site.id]);

  const setAllVisibleGroupsCollapsed = (collapsed: boolean) => {
    setCollapsedSites((prev) => {
      const next = { ...prev };
      for (const g of fleetGroups) {
        next[g.site.id] = collapsed;
      }
      persistCollapsedSites(next);
      return next;
    });
    if (collapsed) setOpenConfigRigs({});
  };

  const visibleShopSites = SITES.filter((site) => {
    if (shopFilter === 'all') return true;
    if (shopFilter === 'affordable') {
      const owned = getRigsBySite(state, site.id).length;
      return owned < site.maxRigs && canAffordCost(state, getEffectiveBuyRigCost(state, site.id, owned));
    }
    return site.sector === shopFilter;
  });

  const readyShopSites: SiteDef[] = [];
  const lockedShopSites: { site: SiteDef; missingSymbols: string[] }[] = [];
  for (const site of visibleShopSites) {
    const missingSymbols = getMissingSourceElements(site.id);
    if (missingSymbols.length === 0) {
      readyShopSites.push(site);
    } else {
      lockedShopSites.push({ site, missingSymbols });
    }
  }

  return (
    <div className="space-y-3 pb-4">
      {/* Power Grid Status Strip */}
      <div
        className={`retro-box px-3 py-2 flex items-center justify-between gap-2 ${
          isBrownout ? 'bg-[#fff0f0]' : ''
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BoltIcon className="w-6 h-6 shrink-0" />
          <div className="leading-tight">
            <div className="text-lg font-bold text-[#182028]">
              POWER GRID:{' '}
              <span className={isBrownout ? 'text-[#cc2936]' : 'text-[#1c8a3b]'}>
                {usedMW} / {maxMW} MW
              </span>
            </div>
            {isBrownout ? (
              <div className="text-base text-[#b81d2a]">
                LOW POWER! Rigs at {Math.round(powerEff * 100)}% speed — build Generators!
              </div>
            ) : (
              <div className="text-base text-[#506070]">
                {mode === 'rigs'
                  ? `${state.rigs.length} active rig${state.rigs.length === 1 ? '' : 's'} mining`
                  : '30 specialized rigs (≤4 elements each) & Grid Utilities'}
              </div>
            )}
          </div>
        </div>
        {isBrownout && !(mode === 'shop' && shopSection === 'utilities') && (
          <button
            onClick={() => {
              setShopSection('utilities');
              onGoToShop('utilities');
            }}
            className="retro-btn retro-btn-red px-2.5 py-1.5 text-[9px] shrink-0"
          >
            + MW
          </button>
        )}
      </div>

      {/* ==================== RIGS TAB: ACTIVE FLEET ==================== */}
      {mode === 'rigs' && (
        <div className="space-y-3">
          {hasAccelerator && (() => {
            const heatGen = getAcceleratorHeatGenPerSec(state);
            const heatCool = getAcceleratorCoolingPerSec(state);
            const netHeat = heatGen - heatCool;
            const isHeating = netHeat > 0.05;
            return (
              <div className="retro-box px-3 py-2 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-base">
                  <span className="font-pixel text-[8px] sm:text-[9px] text-[#cc2936]">
                    CYCLOTRON CORE TEMP
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 border font-pixel text-[6px] ${
                        isHeating
                          ? 'bg-[#ffe0e3] border-[#cc2936] text-[#9c1a25]'
                          : 'bg-[#d8f5de] border-[#0c4a1c] text-[#04240d]'
                      }`}
                    >
                      {isHeating
                        ? `▲ +${netHeat.toFixed(1)}/s HEAT`
                        : '✓ STABLE'}
                    </span>
                    <span className="font-pixel text-[9px] text-[#182028]">
                      {Math.round(state.acceleratorHeat)}%
                      {state.acceleratorOverheated ? ' OVERHEAT!' : ''}
                    </span>
                  </div>
                </div>
                <div className="gauge-track">
                  <div
                    className={
                      state.acceleratorHeat > 75
                        ? 'gauge-fill-red'
                        : state.acceleratorHeat > 45
                        ? 'gauge-fill-yellow'
                        : 'gauge-fill-green'
                    }
                    style={{ width: `${Math.round(state.acceleratorHeat)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-[#506070]">
                  <span>
                    Heat Gen: <strong className="text-[#cc2936]">{heatGen.toFixed(1)}/s</strong> •
                    Cooling: <strong className="text-[#2968b8]">{heatCool.toFixed(1)}/s</strong>
                  </span>
                  {isHeating && (
                    <button
                      type="button"
                      onClick={() => {
                        setShopSection('utilities');
                        onGoToShop('utilities');
                      }}
                      className="text-[#2968b8] font-bold underline cursor-pointer"
                    >
                      Upgrade Cooling in Shop ▸
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Fleet View Controls: Collapse/Expand All + Sector Filters */}
          {fleetGroups.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-pixel text-[8px] text-[#d5e3f2] drop-shadow-[1px_1px_0_#0d151e]">
                  {fleetGroups.length} RIG TYPE{fleetGroups.length === 1 ? '' : 'S'} •{' '}
                  {visibleFleetRigs.length} RIG{visibleFleetRigs.length === 1 ? '' : 'S'}
                </span>
                <div className="flex items-center gap-1.5">
                  {anyGroupExpanded && (
                    <button
                      onClick={() => setAllVisibleGroupsCollapsed(true)}
                      className="retro-btn retro-btn-cream px-2 py-1 text-[7px]"
                    >
                      COLLAPSE ALL ▲
                    </button>
                  )}
                  {anyGroupCollapsed && (
                    <button
                      onClick={() => setAllVisibleGroupsCollapsed(false)}
                      className="retro-btn retro-btn-gold px-2 py-1 text-[7px]"
                    >
                      EXPAND ALL ▾
                    </button>
                  )}
                </div>
              </div>

              {state.rigs.length >= 5 && (
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => setFleetSectorFilter('all')}
                    className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                      fleetSectorFilter === 'all'
                        ? 'bg-[#2968b8] text-white'
                        : 'bg-[#f8f7ee] text-[#182028]'
                    }`}
                  >
                    ALL ({state.rigs.length})
                  </button>
                  {SECTORS.map((sec) => {
                    const cnt = state.rigs.filter(
                      (r) => SITE_BY_ID[r.siteId]?.sector === sec.id
                    ).length;
                    if (cnt === 0) return null;
                    return (
                      <button
                        key={sec.id}
                        onClick={() => setFleetSectorFilter(sec.id)}
                        className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                          fleetSectorFilter === sec.id
                            ? 'bg-[#2968b8] text-white'
                            : 'bg-[#f8f7ee] text-[#182028]'
                        }`}
                      >
                        {sec.shortLabel} ({cnt})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {fleetGroups.map(({ site, rigs }) => {
            const isCollapsed = Boolean(collapsedSites[site.id]);
            const isOverheated = isAcceleratorSite(site.id) && state.acceleratorOverheated;
            const compatible = getCompatibleElements(site.id);

            // Aggregate metrics for this rig type (used in both collapsed summary & multi-rig header)
            let totalPowerMW = 0;
            let totalRatePerMin = 0;
            let minLevel = Infinity;
            let maxLevel = 0;
            let maxPct = 0;
            let upgradeReadyCount = 0;
            let autoSellCount = 0;
            let activelySellingCount = 0;
            let stockingCount = 0;
            let autoSellCashPerMin = 0;
            const targetTotals = new Map<
              string,
              {
                count: number;
                ratePerMin: number;
                autoSellCount: number;
                activelySellingCount: number;
                stockingCount: number;
              }
            >();

            for (const rig of rigs) {
              const rigMods = getRigActiveModules(rig);
              const pMW = getRigPowerMW(state, rig);
              const cycleSec = getRigCycleSec(state, rig);
              const rate = getElementMiningRatePerMin(
                state,
                rig.siteId,
                rig.level,
                rig.targetSymbol,
                rigMods
              );
              const pct = Math.min(100, Math.max(0, (rig.progressSec / cycleSec) * 100));

              totalPowerMW += pMW;
              totalRatePerMin += rate;
              if (rig.level < minLevel) minLevel = rig.level;
              if (rig.level > maxLevel) maxLevel = rig.level;
              if (pct > maxPct) maxPct = pct;

              let rigActivelySelling = false;
              let rigStocking = false;
              if (rig.autoSell) {
                autoSellCount += 1;
                const stock = state.inventory[rig.targetSymbol] ?? 0;
                const thresh = getRigAutoSellThreshold(rig);
                if (stock >= thresh) {
                  rigActivelySelling = true;
                  activelySellingCount += 1;
                  autoSellCashPerMin +=
                    rate *
                    getElementMarketPrice(state, rig.targetSymbol) *
                    getRigModulesAutoSellMultiplier(rigMods);
                } else {
                  rigStocking = true;
                  stockingCount += 1;
                }
              }

              if (rig.level < site.maxLevel) {
                const nextCost = getEffectiveRigLevelUpCost(state, rig.siteId, rig.level + 1);
                if (canAffordCost(state, nextCost)) upgradeReadyCount += 1;
              }

              const prevTarget = targetTotals.get(rig.targetSymbol) ?? {
                count: 0,
                ratePerMin: 0,
                autoSellCount: 0,
                activelySellingCount: 0,
                stockingCount: 0,
              };
              targetTotals.set(rig.targetSymbol, {
                count: prevTarget.count + 1,
                ratePerMin: prevTarget.ratePerMin + rate,
                autoSellCount: prevTarget.autoSellCount + (rig.autoSell ? 1 : 0),
                activelySellingCount:
                  prevTarget.activelySellingCount + (rigActivelySelling ? 1 : 0),
                stockingCount: prevTarget.stockingCount + (rigStocking ? 1 : 0),
              });
            }

            const levelLabel =
              minLevel === maxLevel ? `LV.${minLevel}` : `LV.${minLevel}–${maxLevel}`;
            const allRigsMaxed = rigs.length > 0 && minLevel >= site.maxLevel;

            // ==================== COLLAPSED SUMMARY CARD ====================
            if (isCollapsed) {
              const breakdown = Array.from(targetTotals.entries()).map(([sym, info]) => {
                const el = ELEMENT_BY_SYMBOL[sym] ?? compatible[0];
                const meta = CATEGORY_META[el.category];
                const isCollected = state.discovered.includes(el.symbol);
                const stock = state.inventory[el.symbol] ?? 0;
                return { el, meta, isCollected, stock, ...info };
              });

              return (
                <div key={site.id} className="retro-box p-3">
                  {/* Clickable Header: Full Rig Type Name + Count Badge + Expand Button */}
                  <div
                    onClick={() => toggleSiteCollapsed(site.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleSiteCollapsed(site.id);
                      }
                    }}
                    className="flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b-2 border-[#d5d2c2] cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {allRigsMaxed && (
                        <GreenCheckTick
                          className="w-4 h-4 shrink-0"
                          title={`All ${site.name} upgrades complete (Lv.${site.maxLevel})`}
                        />
                      )}
                      <h3 className="font-pixel text-[10px] sm:text-[11px] text-[#182028] leading-relaxed break-words">
                        {site.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="font-pixel text-[8px] px-1.5 py-0.5 border-2 border-[#182028] text-white"
                        style={{ backgroundColor: site.accentColor }}
                      >
                        ×{rigs.length} {rigs.length === 1 ? 'RIG' : 'RIGS'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSiteCollapsed(site.id);
                        }}
                        className="retro-btn retro-btn-gold px-2 py-1 text-[8px]"
                      >
                        EXPAND ▾
                      </button>
                    </div>
                  </div>

                  {/* Summary Sprite + Combined Fleet Stats + Next Harvest Gauge */}
                  <div className="flex items-center gap-3">
                    <div className="border-3 border-[#182028] bg-[#e7e5d6] p-0.5 shrink-0 shadow-[2px_2px_0_#182028]">
                      <SitePixelIcon
                        siteId={site.id}
                        className={`w-14 h-14 ${isOverheated ? '' : 'sprite-bob'}`}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-base text-[#506070]">
                        <span
                          className={`font-pixel text-[8px] px-1.5 py-0.5 border ${
                            allRigsMaxed
                              ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                              : 'bg-[#e7e5d6] border-[#182028] text-[#182028]'
                          }`}
                        >
                          {allRigsMaxed ? `✓ ${levelLabel} MAX` : levelLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BoltIcon className="w-4 h-4 shrink-0" />
                          {totalPowerMW} MW
                        </span>
                        <span className="text-[#2968b8] font-bold">
                          {formatRate(totalRatePerMin)} total
                        </span>
                      </div>

                      {(isOverheated || allRigsMaxed || upgradeReadyCount > 0 || autoSellCount > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {isOverheated && (
                            <span className="px-1.5 py-0.5 bg-[#ef233c] text-white border border-[#182028] font-pixel text-[7px]">
                              OVERHEATED — EXPAND TO VENT
                            </span>
                          )}
                          {allRigsMaxed ? (
                            <span className="px-1.5 py-0.5 bg-[#2fd657] text-[#04240d] border border-[#0c4a1c] font-pixel text-[7px]">
                              ✓ ALL UPGRADES COMPLETE
                            </span>
                          ) : (
                            upgradeReadyCount > 0 && (
                              <span className="px-1.5 py-0.5 bg-[#12b847] text-white border border-[#182028] font-pixel text-[7px]">
                                ▲ {upgradeReadyCount} UPGRADE{upgradeReadyCount === 1 ? '' : 'S'} READY
                              </span>
                            )
                          )}
                          {activelySellingCount > 0 && (
                            <span className="px-1.5 py-0.5 border border-[#182028] font-pixel text-[7px] bg-[#ffe066] text-[#211604]">
                              $ AUTO-SELL{' '}
                              {activelySellingCount === rigs.length
                                ? 'ON'
                                : `${activelySellingCount}/${rigs.length}`}{' '}
                              (~{formatCash(autoSellCashPerMin)}/m)
                            </span>
                          )}
                          {stockingCount > 0 && (
                            <span className="px-1.5 py-0.5 border border-[#182028] font-pixel text-[7px] bg-[#dbeafe] text-[#12325a]">
                              ⏳ STOCKING UP
                              {rigs.length > 1 ? ` (${stockingCount}/${rigs.length})` : ''}
                            </span>
                          )}
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between text-xs mb-0.5">
                          <span className="font-pixel text-[7px] text-[#506070]">
                            {isOverheated ? 'CORE TEMP' : 'NEXT HARVEST'}
                          </span>
                          <span className="font-pixel text-[7px] text-[#182028]">
                            {isOverheated
                              ? `${Math.round(state.acceleratorHeat)}%`
                              : `${Math.round(maxPct)}%`}
                          </span>
                        </div>
                        <div className="gauge-track">
                          <div
                            className={
                              isOverheated
                                ? 'gauge-fill-red'
                                : isBrownout
                                ? 'gauge-fill-yellow'
                                : 'gauge-fill-green'
                            }
                            style={{ width: `${isOverheated ? state.acceleratorHeat : maxPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mining Breakdown Chips Across All Owned Rigs of This Type */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {breakdown.map((item) => (
                      <button
                        key={item.el.symbol}
                        type="button"
                        onClick={() => onInspectElement(item.el.symbol)}
                        style={{
                          backgroundColor: item.meta.bg,
                          borderColor: '#182028',
                          color: item.meta.text,
                        }}
                        className="px-2 py-1 border-2 flex items-center gap-1.5 text-left cursor-pointer shadow-[2px_2px_0_#0d151e] active:translate-y-0.5"
                      >
                        {item.count > 1 && (
                          <span className="px-1 py-0.5 bg-[#182028] text-[#ffe066] font-pixel text-[7px] leading-none">
                            ×{item.count}
                          </span>
                        )}
                        <span className="font-pixel text-[8px]">{item.el.symbol}</span>
                        <span className="text-sm font-bold leading-none">{item.el.name}</span>
                        <span className="text-xs opacity-90 leading-none">
                          • {formatRate(item.ratePerMin)}
                        </span>
                        {item.activelySellingCount > 0 && (
                          <span
                            title="Auto-selling"
                            className="px-1 bg-[#ffe066] text-[#211604] border border-[#182028] font-pixel text-[6px] leading-tight"
                          >
                            $
                          </span>
                        )}
                        {item.stockingCount > 0 && (
                          <span
                            title="Stocking up to auto-sell target"
                            className="px-1 bg-[#dbeafe] text-[#12325a] border border-[#182028] font-pixel text-[6px] leading-tight"
                          >
                            ⏳
                          </span>
                        )}
                        {!item.isCollected && (
                          <span className="px-1 bg-[#cc2936] text-white font-pixel text-[6px] leading-tight">
                            NEW
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }

            // ==================== EXPANDED RIG TYPE VIEW ====================
            const renderRigCard = (rig: OwnedRig, showInlineCollapse: boolean) => {
              const rigSlots = getRigModules(rig);
              const activeModules = getRigActiveModules(rig);
              const slotCount = getRigModuleSlotCount(rig.level);
              const cycleSec = getRigCycleSec(state, rig);
              const ratePerMin = getElementMiningRatePerMin(
                state,
                rig.siteId,
                rig.level,
                rig.targetSymbol,
                activeModules
              );
              const mwCutPct = Math.round((1 - getRigLevelPowerFactor(rig.level)) * 100);
              const pct = Math.min(100, Math.max(0, (rig.progressSec / cycleSec) * 100));
              const powerMW = getRigPowerMW(state, rig);
              const isAccelRig = isAcceleratorSite(rig.siteId);
              const heatGenPerSec = isAccelRig ? getRigHeatGenPerSec(state, rig) : 0;
              const targetEl = ELEMENT_BY_SYMBOL[rig.targetSymbol] ?? compatible[0];
              const targetMeta = CATEGORY_META[targetEl.category];
              const targetOwned = state.inventory[targetEl.symbol] ?? 0;
              const unitPrice = getElementMarketPrice(state, targetEl.symbol);
              const autoSellOn = Boolean(rig.autoSell);
              const autoSellThreshold = getRigAutoSellThreshold(rig);
              const isAccumulatingForTarget =
                autoSellOn && autoSellThreshold > 0 && targetOwned < autoSellThreshold;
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
                !isMax && isAccelRig
                  ? getRigHeatGenForLevel(state, rig.siteId, nextLevel, activeModules)
                  : heatGenPerSec;
              const nextSlotCount = !isMax ? getRigModuleSlotCount(nextLevel) : slotCount;
              const nextUnlocksSlot = !isMax && nextSlotCount > slotCount;

              const configOpen = Boolean(openConfigRigs[rig.id]);
              const undiscoveredCompatible = compatible.filter(
                (e) => !state.discovered.includes(e.symbol)
              ).length;

              return (
                <div
                  key={rig.id}
                  id={`rig-card-${rig.id}`}
                  className={`retro-box p-3 scroll-mt-28 ${
                    rigFocus?.rigId === rig.id ? 'ring-4 ring-[#ffe066]' : ''
                  }`}
                >
                  {/* Full-Width Rig Title Header (never clips) */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b-2 border-[#d5d2c2]">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <h3 className="font-pixel text-[10px] sm:text-[11px] text-[#182028] leading-relaxed break-words">
                        {site.name} #{rig.rigNumber}
                      </h3>
                      {activeModules.map((modId, mIdx) => {
                        const modDef = COMPOUND_BY_ID[modId];
                        if (!modDef) return null;
                        return (
                          <span
                            key={`${modId}_${mIdx}`}
                            title={`Slot #${mIdx + 1}: ${modDef.name} (${modDef.moduleEffect.summary})`}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#d8f5de] border border-[#0c4a1c] text-[#04240d] font-pixel text-[6px]"
                          >
                            ⚙ {modDef.formula}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        title={`${slotCount} Foundry Module Slot${slotCount === 1 ? '' : 's'} unlocked${mwCutPct > 0 ? ` • -${mwCutPct}% Base MW` : ''}`}
                        className="font-pixel text-[8px] px-1.5 py-0.5 border-2 border-[#182028] text-white"
                        style={{ backgroundColor: site.accentColor }}
                      >
                        LV.{rig.level} • {activeModules.length}/{slotCount}⚙
                      </span>
                      {showInlineCollapse && (
                        <button
                          type="button"
                          onClick={() => toggleSiteCollapsed(site.id)}
                          className="retro-btn retro-btn-cream px-2 py-1 text-[7px]"
                          aria-label={`Collapse ${site.name}`}
                        >
                          COLLAPSE ▲
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="border-3 border-[#182028] bg-[#e7e5d6] p-0.5 shrink-0 shadow-[2px_2px_0_#182028]">
                      <SitePixelIcon
                        siteId={rig.siteId}
                        className={`w-16 h-16 ${isOverheated ? '' : 'sprite-bob'}`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-base text-[#506070]">
                        <span className="inline-flex items-center gap-1">
                          <BoltIcon className="w-4 h-4 shrink-0" />
                          {powerMW} MW
                        </span>
                        <span>⏱ {cycleSec.toFixed(1)}s</span>
                        <span className="text-[#2968b8] font-bold">{formatRate(ratePerMin)}</span>
                      </div>

                      {rig.lastYield && (
                        <div
                          className={`text-sm font-bold mt-1 ${
                            rig.lastYield.soldFor ? 'text-[#99610b]' : 'text-[#1c8a3b]'
                          }`}
                        >
                          {rig.lastYield.soldFor && rig.lastYield.storedAmount
                            ? `Stored +${rig.lastYield.storedAmount} • Auto-sold ${
                                rig.lastYield.soldAmount ?? rig.lastYield.amount
                              } ${rig.lastYield.symbol} → +${formatCash(rig.lastYield.soldFor)}`
                            : rig.lastYield.soldFor
                            ? `Auto-sold ${
                                rig.lastYield.soldAmount ?? rig.lastYield.amount
                              } ${rig.lastYield.symbol} → +${formatCash(rig.lastYield.soldFor)}`
                            : `Last harvest: +${rig.lastYield.amount} ${rig.lastYield.symbol}`}
                          {rig.lastYield.isNew
                            ? ` ★ NEW!${
                                rig.lastYield.discoveryBonus
                                  ? ` (+${formatCash(rig.lastYield.discoveryBonus)})`
                                  : ''
                              }`
                            : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Full-Width Currently Mining Bar + Collapsible Mining Config Trigger */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 bg-[#e7e5d6] border-2 border-[#182028] px-2.5 py-1.5">
                    <button
                      onClick={() => onInspectElement(targetEl.symbol)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        style={{
                          backgroundColor: targetMeta.bg,
                          borderColor: targetMeta.border,
                          color: targetMeta.text,
                        }}
                        className="px-2 py-1 border-2 font-pixel text-[10px] shrink-0"
                      >
                        {targetEl.symbol}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <div className="text-base font-bold text-[#182028] break-words">
                          {targetEl.name}
                        </div>
                        <div className="text-sm text-[#506070]">
                          {isActivelyAutoSelling
                            ? autoSellThreshold > 0
                              ? `Auto-Sell (Keep ${autoSellThreshold})`
                              : 'Auto-Selling'
                            : isAccumulatingForTarget
                            ? `Stocking (${targetOwned}/${autoSellThreshold})`
                            : 'Mining'}{' '}
                          • Stock: <strong className="text-[#99610b]">{targetOwned}</strong>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-expanded={configOpen}
                      onClick={() => toggleRigConfigOpen(rig.id)}
                      className="retro-btn retro-btn-gold px-2.5 py-1.5 text-[8px] shrink-0"
                    >
                      {configOpen ? 'MINING CONFIG ▲' : 'MINING CONFIG ▾'}
                      {!configOpen && undiscoveredCompatible > 0 && (
                        <span className="ml-0.5 text-[#cc2936]">★</span>
                      )}
                    </button>
                  </div>

                  {/* Collapsible Mining Config Panel (Element Selector + Auto-Sell Controls) */}
                  {configOpen && (
                    <div className="mt-2 p-2.5 bg-[#dcd8c6] border-2 border-[#182028] space-y-2.5">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#182028]/25">
                        <span className="font-pixel text-[8px] text-[#182028]">
                          MINING CONFIG
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRigConfigOpen(rig.id)}
                          className="font-pixel text-[7px] text-[#2968b8] underline cursor-pointer"
                        >
                          COLLAPSE ▲
                        </button>
                      </div>

                      {/* Target Element Selector */}
                      <div className="retro-screen p-2.5">
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <span className="font-pixel text-[8px] text-[#ffe066]">
                            PICK ELEMENT TO MINE (LIVE RATE):
                          </span>
                          <span className="text-sm text-[#a8c0d8] shrink-0">
                            {compatible.length} compatible
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {compatible.map((el) => {
                            const meta = CATEGORY_META[el.category];
                            const isSelected = rig.targetSymbol === el.symbol;
                            const isCollected = state.discovered.includes(el.symbol);
                            const qty = state.inventory[el.symbol] ?? 0;
                            const elCycle = getRigCycleSecForElement(
                              state,
                              rig.siteId,
                              rig.level,
                              el.symbol,
                              activeModules
                            );
                            const elRate = getElementMiningRatePerMin(
                              state,
                              rig.siteId,
                              rig.level,
                              el.symbol,
                              activeModules
                            );

                            return (
                              <button
                                key={el.symbol}
                                onClick={() => onSelectRigTarget(rig.id, el.symbol)}
                                style={{
                                  backgroundColor: isSelected ? meta.border : meta.bg,
                                  borderColor: isSelected ? '#ffffff' : meta.border,
                                  color: isSelected ? '#182028' : meta.text,
                                }}
                                className="p-2 border-2 text-left cursor-pointer transition-transform active:scale-95 flex flex-col justify-between"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-pixel text-[9px]">
                                    {isSelected ? '▶' : ''}
                                    {el.symbol}
                                  </span>
                                  {!isCollected ? (
                                    <span className="font-pixel text-[7px] px-1 bg-[#cc2936] text-white">
                                      NEW
                                    </span>
                                  ) : (
                                    <ElementVialIcon collected className="w-3.5 h-3.5" />
                                  )}
                                </div>
                                <div className="text-sm leading-tight truncate mt-0.5 font-bold">
                                  {el.name}
                                </div>
                                <div className="flex items-center justify-between text-xs leading-tight mt-0.5 opacity-95">
                                  <span>
                                    {formatRate(elRate)} ({elCycle.toFixed(1)}s)
                                  </span>
                                  <span>x{qty}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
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
                                ? `⏳ STOCKING TO ${autoSellThreshold} (${targetOwned}/${autoSellThreshold})`
                                : 'AUTO-SELL HARVEST'}
                            </div>
                            <div className="text-sm text-[#182028]">
                              {isActivelyAutoSelling ? (
                                <>
                                  Sells {targetEl.symbol} at{' '}
                                  <strong className="text-[#99610b]">
                                    {formatCash(unitPrice)}
                                  </strong>
                                  /ea (~{formatCash(estCashPerMin)}/m)
                                </>
                              ) : isAccumulatingForTarget ? (
                                <>
                                  Need <strong>{autoSellThreshold - targetOwned}</strong> more{' '}
                                  {targetEl.symbol}, then sells at{' '}
                                  <strong className="text-[#99610b]">
                                    {formatCash(unitPrice)}
                                  </strong>
                                  /ea
                                </>
                              ) : (
                                <>
                                  Storing {targetEl.symbol} • Market:{' '}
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

                      {/* Rig Gear Module Slots (1 at Lv.1, 2 at Lv.3, 3 at Lv.5) */}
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
                                  Stack crafted alloys &amp; compounds — Slot 2 unlocks at Lv.3, Slot 3 at Lv.5.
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

                            {/* 3 Visual Gear Module Slots */}
                            <div className="grid grid-cols-1 gap-1.5">
                              {[0, 1, 2].map((slotIdx) => {
                                const unlockLv = slotIdx === 0 ? 1 : slotIdx === 1 ? 3 : 5;
                                const isUnlocked = slotIdx < slotCount;
                                const installedId = isUnlocked ? rigSlots[slotIdx] : null;
                                const installedDef = installedId ? COMPOUND_BY_ID[installedId] : null;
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
                                    onClick={() =>
                                      setSelectedModuleSlot((prev) => ({
                                        ...prev,
                                        [rig.id]: slotIdx,
                                      }))
                                    }
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setSelectedModuleSlot((prev) => ({
                                          ...prev,
                                          [rig.id]: slotIdx,
                                        }));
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
                                No spare modules in Foundry stock — craft Steel, Batteries, Tungsten-Carbide, or Superconductors in <strong>TOWN → FOUNDRY</strong>!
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
                                          <CompoundPixelIcon id={mod.id} className="w-full h-full" />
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
                    </div>
                  )}

                  {/* Animated Extraction Gauge */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-sm mb-0.5">
                      <span className="font-pixel text-[8px] text-[#506070]">
                        {isOverheated
                          ? 'OVERHEATED! VENT TO RESUME'
                          : isActivelyAutoSelling
                          ? `AUTO-SELLING ${targetEl.symbol.toUpperCase()} • ${formatRate(ratePerMin)}`
                          : isAccumulatingForTarget
                          ? `STOCKING ${targetEl.symbol.toUpperCase()} (${targetOwned}/${autoSellThreshold}) • ${formatRate(ratePerMin)}`
                          : `MINING ${targetEl.symbol.toUpperCase()} ONLY • ${formatRate(ratePerMin)}`}
                      </span>
                      <span className="font-pixel text-[8px] text-[#182028]">
                        {isOverheated
                          ? `${Math.round(state.acceleratorHeat)}%`
                          : `${Math.round(pct)}%`}
                      </span>
                    </div>
                    <div className="gauge-track">
                      <div
                        className={
                          isOverheated
                            ? 'gauge-fill-red'
                            : isBrownout
                            ? 'gauge-fill-yellow'
                            : 'gauge-fill-green'
                        }
                        style={{ width: `${isOverheated ? state.acceleratorHeat : pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Boost (Costs Cash) & Efficiency / Module-Slot Upgrade Buttons */}
                  {(() => {
                    const boostCost = getRigBoostCost(state, rig);
                    const canBoost = isOverheated || state.cash >= boostCost;
                    const upgradeBtnLabel = nextUnlocksSlot
                      ? `LV.${nextLevel} (+SLOT #${nextSlotCount}!)`
                      : `LV.${nextLevel} (-MW${isAccelRig ? ' • -HEAT' : ''})`;
                    return (
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onBoostRig(rig.id)}
                          disabled={!canBoost}
                          className={`retro-btn py-2 px-1.5 text-[8px] sm:text-[9px] ${
                            isOverheated
                              ? 'retro-btn-red'
                              : canBoost
                              ? 'retro-btn-green'
                              : 'retro-btn-cream'
                          }`}
                        >
                          {isOverheated
                            ? 'VENT HEAT (FREE)'
                            : `BOOST ${targetEl.symbol} (${formatCash(boostCost)})`}
                        </button>

                        {isMax ? (
                          <div className="flex items-center justify-center border-2 border-[#0c4a1c] bg-[#d8f5de] font-pixel text-[8px] text-[#04240d] px-1 text-center">
                            ✓ MAX LV.{site.maxLevel} ({slotCount} SLOTS)
                          </div>
                        ) : (
                          <button
                            onClick={() => onLevelUpRig(rig.id)}
                            disabled={!canLevelUp}
                            className={`retro-btn py-2 px-1.5 text-[8px] sm:text-[9px] ${
                              canLevelUp ? 'retro-btn-gold' : 'retro-btn-cream'
                            }`}
                          >
                            {upgradeBtnLabel}
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {nextCost && (
                    <div className="mt-2.5 pt-2 border-t-2 border-dashed border-[#9aa7b8]">
                      <div className="text-sm text-[#506070] mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          Lv.{nextLevel} Efficiency:{' '}
                          <strong className="text-[#1c8a3b]">
                            {powerMW} MW → {nextPowerMW} MW
                          </strong>{' '}
                          (-12% base MW)
                        </span>
                        {isAccelRig && (
                          <span>
                            • Heat:{' '}
                            <strong className="text-[#2968b8]">
                              {heatGenPerSec.toFixed(2)}/s → {nextHeatGenPerSec.toFixed(2)}/s
                            </strong>{' '}
                            (-15%)
                          </span>
                        )}
                        {nextUnlocksSlot && (
                          <span className="px-1.5 py-0.5 bg-[#d8f5de] border border-[#0c4a1c] text-[#04240d] font-pixel text-[7px]">
                            ★ UNLOCKS FOUNDRY SLOT #{nextSlotCount}!
                          </span>
                        )}
                      </div>
                      <CostPills
                        cost={nextCost}
                        state={state}
                        onInspectElement={onInspectRequirement}
                      />
                    </div>
                  )}
                </div>
              );
            };

            if (rigs.length === 1) {
              return renderRigCard(rigs[0], true);
            }

            return (
              <div key={site.id} className="space-y-2">
                {/* Multi-Rig Group Header Bar */}
                <div
                  onClick={() => toggleSiteCollapsed(site.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleSiteCollapsed(site.id);
                    }
                  }}
                  className="bg-[#233345] border-3 border-[#182028] px-3 py-2 shadow-[3px_3px_0_#0d151e] flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {allRigsMaxed && (
                        <GreenCheckTick
                          className="w-4 h-4 shrink-0"
                          title={`All ${site.name} upgrades complete (Lv.${site.maxLevel})`}
                        />
                      )}
                      <div className="font-pixel text-[9px] sm:text-[10px] text-[#ffe066] leading-relaxed break-words">
                        {site.name}
                      </div>
                    </div>
                    <div className="text-sm text-[#d5e3f2] flex flex-wrap items-center gap-x-2">
                      <span>{rigs.length} RIGS</span>
                      <span className={allRigsMaxed ? 'text-[#62f598] font-bold' : ''}>
                        • {allRigsMaxed ? `✓ ${levelLabel} MAX` : levelLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        • <BoltIcon className="w-4 h-4 shrink-0" />
                        {totalPowerMW} MW
                      </span>
                      <span>• {formatRate(totalRatePerMin)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSiteCollapsed(site.id);
                    }}
                    className="retro-btn retro-btn-cream px-2 py-1 text-[8px] shrink-0"
                  >
                    COLLAPSE ▲
                  </button>
                </div>

                {/* Grouped Individual Rigs */}
                <div
                  className="space-y-2.5 pl-2 border-l-4"
                  style={{ borderColor: site.accentColor }}
                >
                  {rigs.map((rig) => renderRigCard(rig, false))}
                </div>
              </div>
            );
          })}

          <button
            onClick={() => onGoToShop('rigs')}
            className="retro-btn retro-btn-blue w-full py-3 text-[10px]"
          >
            + OPEN RIG SHOP
          </button>
        </div>
      )}

      {/* ==================== SHOP TAB: BUY RIGS & UTILITIES ==================== */}
      {mode === 'shop' && (
        <div className="space-y-3">
          {/* Clean 2-Way Toggle: BUY RIGS | UTILITIES */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setShopSection('rigs')}
              className={`retro-btn py-2.5 text-[9px] ${
                shopSection === 'rigs' ? 'retro-btn-blue' : 'retro-btn-cream'
              }`}
            >
              {shopSection === 'rigs' ? '▶ ' : ''}BUY RIGS (30)
              {affordableShopRigsCount > 0 && (
                <span className="px-1 bg-[#38c958] text-[#0b2412] border border-[#182028] text-[8px]">
                  {affordableShopRigsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setShopSection('utilities')}
              className={`retro-btn py-2.5 text-[9px] ${
                shopSection === 'utilities' ? 'retro-btn-blue' : 'retro-btn-cream'
              }`}
            >
              {shopSection === 'utilities' ? '▶ ' : ''}UTILITIES
              {affordableUpgradesCount > 0 && (
                <span className="px-1 bg-[#ffe066] text-[#211604] border border-[#182028] text-[8px]">
                  {affordableUpgradesCount}
                </span>
              )}
            </button>
          </div>

          {shopSection === 'rigs' ? (
            <>
              {/* Sector Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    setShopFilter('all');
                    onClearShopFocus();
                  }}
                  className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                    shopFilter === 'all' ? 'bg-[#2968b8] text-white' : 'bg-[#f8f7ee] text-[#182028]'
                  }`}
                >
                  ALL ({SITES.length})
                </button>
                <button
                  onClick={() => {
                    setShopFilter('affordable');
                    onClearShopFocus();
                  }}
                  className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                    shopFilter === 'affordable'
                      ? 'bg-[#1c8a3b] text-white'
                      : 'bg-[#d8f5de] text-[#0f471e]'
                  }`}
                >
                  CAN BUY ({affordableShopRigsCount})
                </button>
                {SECTORS.map((sec) => {
                  const active = shopFilter === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => {
                        setShopFilter(sec.id);
                        onClearShopFocus();
                      }}
                      style={{
                        backgroundColor: active ? sec.color : '#f8f7ee',
                        color: active ? '#ffffff' : '#182028',
                      }}
                      className="px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer"
                    >
                      {active ? '▶ ' : ''}
                      {sec.shortLabel}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const renderShopRigCard = (site: SiteDef, missingSymbols?: string[]) => {
                  const ownedCount = getRigsBySite(state, site.id).length;
                  const atCap = ownedCount >= site.maxRigs;
                  const cost = getEffectiveBuyRigCost(state, site.id, ownedCount);
                  const canBuy = !atCap && canAffordCost(state, cost);
                  const compatible = ELEMENTS_BY_SITE[site.id] ?? [];
                  const collectedHere = compatible.filter((e) =>
                    state.discovered.includes(e.symbol)
                  ).length;
                  const selectedSym =
                    shopSelectedTarget[site.id] ?? compatible[0]?.symbol ?? site.defaultTarget;
                  const selectedEl = ELEMENT_BY_SYMBOL[selectedSym] ?? compatible[0];
                  const isHighlighted = shopFocus?.siteId === site.id;

                  return (
                    <div
                      key={site.id}
                      id={`shop-rig-${site.id}`}
                      className={`retro-box p-3 scroll-mt-28 ${
                        isHighlighted ? 'ring-4 ring-[#ffe066]' : ''
                      }`}
                    >
                      {/* Full-Width Shop Rig Title Header (never clips) */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b-2 border-[#d5d2c2]">
                        <h3 className="font-pixel text-[10px] sm:text-[11px] text-[#182028] leading-relaxed break-words">
                          {site.name}
                        </h3>
                        <span
                          className="font-pixel text-[8px] px-1.5 py-0.5 border-2 border-[#182028] text-white shrink-0"
                          style={{ backgroundColor: ownedCount > 0 ? '#1c8a3b' : '#506070' }}
                        >
                          OWN {ownedCount}/{site.maxRigs}
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="border-3 border-[#182028] bg-[#e7e5d6] p-0.5 shrink-0 shadow-[2px_2px_0_#182028]">
                          <SitePixelIcon siteId={site.id} className="w-16 h-16" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-base text-[#506070] leading-snug">
                            {site.tagline}
                          </p>
                          <div className="text-sm text-[#182028] mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                            <span className="inline-flex items-center gap-1">
                              <BoltIcon className="w-4 h-4 shrink-0" />
                              {site.basePowerMW} MW
                            </span>
                            {isAcceleratorSite(site.id) && (
                              <span className="font-bold text-[#a61c3c]">
                                Heat: +{getRigHeatGenForLevel(state, site.id, 1).toFixed(1)}/s
                              </span>
                            )}
                            <span>
                              Collected:{' '}
                              <strong className="text-[#1c8a3b]">
                                {collectedHere}/{compatible.length}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {!atCap && (
                        <div className="mt-2.5 retro-screen p-2">
                          <div className="font-pixel text-[8px] text-[#ffe066] mb-1.5 leading-relaxed">
                            PICK STARTING ELEMENT ({compatible.length} COMPATIBLE • LV.1 RATE):
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {compatible.map((el) => {
                              const meta = CATEGORY_META[el.category];
                              const active = selectedSym === el.symbol;
                              const isNew = !state.discovered.includes(el.symbol);
                              const elCycle = getRigCycleSecForElement(state, site.id, 1, el.symbol);
                              const elRate = getElementMiningRatePerMin(state, site.id, 1, el.symbol);
                              return (
                                <button
                                  key={el.symbol}
                                  onClick={() =>
                                    setShopSelectedTarget((prev) => ({
                                      ...prev,
                                      [site.id]: el.symbol,
                                    }))
                                  }
                                  style={{
                                    backgroundColor: active ? meta.border : meta.bg,
                                    borderColor: active ? '#ffffff' : meta.border,
                                    color: active ? '#182028' : meta.text,
                                  }}
                                  className="px-2 py-1.5 border-2 text-left cursor-pointer"
                                >
                                  <div className="flex items-start justify-between gap-1">
                                    <span className="font-pixel text-[8px] leading-snug break-words min-w-0">
                                      {active ? '▶' : ''}
                                      {el.symbol}
                                    </span>
                                    {isNew && (
                                      <span className="font-pixel text-[6px] px-1 bg-[#cc2936] text-white shrink-0">
                                        NEW
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-sm font-bold leading-tight break-words mt-0.5">
                                    {el.name}
                                  </div>
                                  <div className="text-xs leading-tight mt-0.5 opacity-95">
                                    {formatRate(elRate)} ({elCycle.toFixed(1)}s)
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {missingSymbols && missingSymbols.length > 0 && (
                        <div className="mt-2.5 px-2 py-1.5 bg-[#fff3cd] border-2 border-[#99610b] text-sm text-[#4a2f04] leading-snug">
                          <strong>Missing source rig for:</strong>{' '}
                          {missingSymbols
                            .map((sym) => {
                              const el = ELEMENT_BY_SYMBOL[sym];
                              return el ? `${el.name} (${sym})` : sym;
                            })
                            .join(', ')}
                        </div>
                      )}

                      <div className="mt-2.5 pt-2 border-t-2 border-dashed border-[#9aa7b8]">
                        {atCap ? (
                          <div className="text-center font-pixel text-[9px] text-[#99610b] py-1">
                            ★ MAXIMUM FLEET ({site.maxRigs}) COMMISSIONED ★
                          </div>
                        ) : (
                          <>
                            <CostPills cost={cost} state={state} onInspectElement={onInspectRequirement} />
                            <button
                              onClick={() => {
                                onBuyRig(site.id, selectedEl.symbol);
                                onClearShopFocus();
                                onGoToRigs();
                              }}
                              disabled={!canBuy}
                              className={`retro-btn w-full mt-2.5 py-2.5 text-[9px] ${
                                canBuy ? 'retro-btn-green' : 'retro-btn-cream'
                              }`}
                            >
                              {canBuy
                                ? `BUY ${site.shortName.toUpperCase()} #${ownedCount + 1} (MINE ${selectedEl.symbol})`
                                : `REQUIREMENTS NOT MET`}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                };

                if (visibleShopSites.length === 0) {
                  return (
                    <div className="retro-box p-4 text-center text-base text-[#506070]">
                      No rigs match this filter right now — gather more cash/elements or switch to ALL!
                    </div>
                  );
                }

                return (
                  <>
                    {readyShopSites.length > 0 ? (
                      readyShopSites.map((site) => renderShopRigCard(site))
                    ) : (
                      <div className="retro-box p-3 text-center text-base text-[#506070]">
                        No rigs in this filter have all required source rigs owned yet — expand Future Rigs below to preview them.
                      </div>
                    )}

                    {lockedShopSites.length > 0 && (
                      <div className="space-y-3 pt-1">
                        <div
                          onClick={() => setShowLockedShopRigs((prev) => !prev)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setShowLockedShopRigs((prev) => !prev);
                            }
                          }}
                          className="retro-box bg-[#e7e5d6] p-3 flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-pixel text-[9px] sm:text-[10px] text-[#3a4654] leading-relaxed">
                              🔒 FUTURE RIGS ({lockedShopSites.length})
                            </div>
                            <div className="text-sm text-[#506070] leading-snug">
                              Requires elements from rigs you don&apos;t own yet
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowLockedShopRigs((prev) => !prev);
                            }}
                            className="retro-btn retro-btn-cream px-2.5 py-1.5 text-[8px] shrink-0"
                          >
                            {showLockedShopRigs ? 'HIDE ▲' : 'SHOW ▾'}
                          </button>
                        </div>

                        {showLockedShopRigs &&
                          lockedShopSites.map(({ site, missingSymbols }) =>
                            renderShopRigCard(site, missingSymbols)
                          )}
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          ) : (
            <div className="space-y-3">
              {UPGRADES.map((upg) => {
                const level = state.upgrades[upg.id];
                const isMax = level >= upg.maxLevel;
                const nextLevel = level + 1;
                const nextCost = !isMax ? upg.getCost(nextLevel) : null;
                const canBuy = nextCost ? canAffordCost(state, nextCost) : false;

                // Compute live Before -> After impact against the player's current fleet & grid
                const nextStatePreview: GameState = {
                  ...state,
                  upgrades: { ...state.upgrades, [upg.id]: nextLevel },
                };

                type StatDiffRow = {
                  label: string;
                  before: string;
                  after: string;
                  delta: string;
                };

                const diffRows: StatDiffRow[] = [];
                let btnLabel = `UPGRADE TO LV.${nextLevel}`;

                if (
                  upg.id === 'generators' ||
                  upg.id === 'geothermal_plants' ||
                  upg.id === 'fission_reactors' ||
                  upg.id === 'fusion_reactors'
                ) {
                  const nextMaxMW = getMaxPowerMW(nextStatePreview);
                  const curEff = Math.round(powerEff * 100);
                  const nextEff = Math.round(getPowerEfficiency(nextStatePreview) * 100);
                  diffRows.push({
                    label: 'Max Grid Power',
                    before: `${maxMW} MW`,
                    after: `${nextMaxMW} MW`,
                    delta: `+${nextMaxMW - maxMW} MW`,
                  });
                  if (isBrownout) {
                    diffRows.push({
                      label: 'Your Fleet Speed',
                      before: `${curEff}%`,
                      after: `${nextEff}%`,
                      delta: nextEff >= 100 ? 'BROWNOUT FIXED' : `+${nextEff - curEff}%`,
                    });
                  } else {
                    const curSpare = Math.max(0, maxMW - usedMW);
                    const nextSpare = Math.max(0, nextMaxMW - usedMW);
                    diffRows.push({
                      label: 'Spare Power',
                      before: `${curSpare} MW`,
                      after: `${nextSpare} MW`,
                      delta: `+${nextSpare - curSpare} MW`,
                    });
                  }
                  btnLabel = `BUILD LV.${nextLevel} (+${nextMaxMW - maxMW} MW)`;
                } else if (upg.id === 'transmission') {
                  const nextUsedMW = getUsedPowerMW(nextStatePreview);
                  const curSavings = Math.min(42, level * 7);
                  const nextSavings = Math.min(42, nextLevel * 7);
                  const curCashPct = level * 15;
                  const nextCashPct = nextLevel * 15;
                  diffRows.push({
                    label: 'Fleet Power Draw',
                    before: `${usedMW} MW (-${curSavings}%)`,
                    after: `${nextUsedMW} MW (-${nextSavings}%)`,
                    delta: `-${nextSavings - curSavings}% MW`,
                  });
                  diffRows.push({
                    label: 'Sale & Contract $',
                    before: `+${curCashPct}%`,
                    after: `+${nextCashPct}%`,
                    delta: '+15% CASH',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (-7% MW • +15% $)`;
                } else if (upg.id === 'drills') {
                  const curSpeedCut = Math.min(45, level * 9);
                  const nextSpeedCut = Math.min(45, nextLevel * 9);
                  diffRows.push({
                    label: 'All Rig Cycle Time',
                    before: `-${curSpeedCut}%`,
                    after: `-${nextSpeedCut}%`,
                    delta: '-9% FASTER',
                  });
                  diffRows.push({
                    label: 'Bonus +1 Unit Chance',
                    before: `${level * 20}%`,
                    after: `${nextLevel * 20}%`,
                    delta: '+20% CHANCE',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (-9% TIME • +20% BONUS)`;
                } else if (upg.id === 'cryo') {
                  diffRows.push({
                    label: 'Cyclotron Cooling',
                    before: `${(level * 2.4).toFixed(1)}/s`,
                    after: `${(nextLevel * 2.4).toFixed(1)}/s`,
                    delta: '+2.4/s COOL',
                  });
                  diffRows.push({
                    label: 'Gas & Accel Bonus',
                    before: `${level * 20}%`,
                    after: `${nextLevel * 20}%`,
                    delta: '+20% YIELD',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (+2.4/s COOL • +20% GAS)`;
                } else if (upg.id === 'liquid_helium_chiller') {
                  diffRows.push({
                    label: 'Cyclotron Cooling',
                    before: `${(level * 4.5).toFixed(1)}/s`,
                    after: `${(nextLevel * 4.5).toFixed(1)}/s`,
                    delta: '+4.5/s COOL',
                  });
                  diffRows.push({
                    label: 'Accel Heat Buildup',
                    before: `-${level * 4}%`,
                    after: `-${nextLevel * 4}%`,
                    delta: '-4% HEAT',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (+4.5/s COOL • -4% HEAT)`;
                } else if (upg.id === 'magnetic_heat_sink') {
                  diffRows.push({
                    label: 'Cyclotron Cooling',
                    before: `${(level * 8.0).toFixed(1)}/s`,
                    after: `${(nextLevel * 8.0).toFixed(1)}/s`,
                    delta: '+8.0/s COOL',
                  });
                  diffRows.push({
                    label: 'Accel Heat Buildup',
                    before: `-${level * 5}%`,
                    after: `-${nextLevel * 5}%`,
                    delta: '-5% HEAT',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (+8.0/s COOL • -5% HEAT)`;
                } else if (upg.id === 'spectrometer') {
                  diffRows.push({
                    label: 'Double-Yield (2x)',
                    before: `${level * 20}%`,
                    after: `${nextLevel * 20}%`,
                    delta: '+20% 2X DROP',
                  });
                  diffRows.push({
                    label: 'Avg Harvest Output',
                    before: `${(1 + level * 0.2).toFixed(2)}x`,
                    after: `${(1 + nextLevel * 0.2).toFixed(2)}x`,
                    delta: '+0.20x AVG',
                  });
                  btnLabel = `BUILD LV.${nextLevel} (+20% DOUBLE YIELD)`;
                }

                return (
                  <div key={upg.id} className="retro-box p-3">
                    {/* Full-Width Utility Title Header (never clips) */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 mb-2 border-b-2 border-[#d5d2c2]">
                      <h3 className="font-pixel text-[10px] sm:text-[11px] text-[#182028] leading-relaxed break-words">
                        {upg.name}
                      </h3>
                      <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-[#2968b8] border-2 border-[#182028] text-white shrink-0">
                        LV.{level}/{upg.maxLevel}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="border-3 border-[#182028] bg-[#e7e5d6] p-0.5 shrink-0 shadow-[2px_2px_0_#182028]">
                        <UpgradePixelIcon id={upg.id} className="w-12 h-12" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base text-[#506070] leading-snug">
                          {upg.shortDesc}
                        </p>
                      </div>
                    </div>

                    {/* Crystal-Clear Before -> After Upgrade Effect Table */}
                    {!isMax ? (
                      <div className="mt-2.5 retro-inset p-2 space-y-1.5">
                        <div className="font-pixel text-[7px] text-[#506070]">
                          WHAT CHANGES AT LV.{nextLevel}:
                        </div>
                        {diffRows.map((row) => (
                          <div
                            key={row.label}
                            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-base leading-tight border-t border-[#c7c5b5] pt-1 first:border-t-0 first:pt-0"
                          >
                            <span className="text-[#182028] font-bold">{row.label}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[#506070]">{row.before}</span>
                              <span className="text-[#182028] font-bold">→</span>
                              <span className="text-[#1c8a3b] font-bold">{row.after}</span>
                              <span className="px-1.5 py-0.5 bg-[#d8f5de] border border-[#1f8a3c] text-[#0f471e] font-pixel text-[7px]">
                                {row.delta}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2.5 retro-inset p-2 text-base font-bold text-[#1c8a3b]">
                        Active Bonus: {upg.effectSummary(level)}
                      </div>
                    )}

                    {!isMax && nextCost ? (
                      <div className="mt-2.5 pt-2 border-t-2 border-dashed border-[#9aa7b8]">
                        <div className="mb-2">
                          <CostPills cost={nextCost} state={state} onInspectElement={onInspectRequirement} />
                        </div>
                        <button
                          onClick={() => onBuyUpgrade(upg.id)}
                          disabled={!canBuy}
                          className={`retro-btn w-full py-2.5 text-[8px] sm:text-[9px] ${
                            canBuy ? 'retro-btn-green' : 'retro-btn-cream'
                          }`}
                        >
                          {canBuy ? btnLabel : `NEED MATERIALS FOR LV.${nextLevel}`}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 pt-2 border-t-2 border-dashed border-[#9aa7b8] text-center font-pixel text-[9px] text-[#99610b]">
                        ★ UTILITY MAXED ★
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
