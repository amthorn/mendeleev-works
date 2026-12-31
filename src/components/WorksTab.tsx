import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CATEGORY_META, ELEMENTS_BY_SITE, ELEMENT_BY_SYMBOL } from '../data/elements';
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
  getEffectiveBuyRigCost,
  getElementMiningRatePerMin,
  getMaxPowerMW,
  getObtainableElements,
  getPowerEfficiency,
  getRigActiveModules,
  getRigAutoSellProfitPerMin,
  getRigCycleSecForElement,
  getRigHeatGenForLevel,
  getRigPowerMW,
  getRigsBySite,
  getUsedPowerMW,
  isAcceleratorSite,
  isAcceleratorThermalSweetSpot,
} from '../engine/gameEngine';
import type {
  CompoundId,
  ElementDef,
  GameState,
  OwnedRig,
  SectorId,
  SiteDef,
  SiteId,
  UpgradeId,
} from '../types/game';
import { telemetry } from '../utils/telemetry';
import { CostPills } from './CostPills';
import {
  BoltIcon,
  SitePixelIcon,
  UpgradePixelIcon,
} from './PixelIcons';
import {
  ProductionLedger,
  type FleetUpgradeFilter,
  type RigSortDir,
  type RigSortKey,
} from './ProductionLedger';

const EXPANDED_ELEMENTS_STORAGE_KEY = 'mendeleev_expanded_elements_v1';
const RIG_SORT_STORAGE_KEY = 'mendeleev_rig_sort_v1';

const DEFAULT_SORT_DIR_BY_KEY: Record<RigSortKey, RigSortDir> = {
  progression: 'asc',
  atomic: 'asc',
  alpha: 'asc',
  speed: 'desc',
  profit: 'desc',
  stock: 'desc',
  mw: 'desc',
};

interface WorksTabProps {
  mode: 'rigs' | 'shop';
  state: GameState;
  shopFocus: { siteId: SiteId; symbol: string; nonce: number } | null;
  rigFocus: { rigId: string; siteId: SiteId; nonce: number } | null;
  onClearShopFocus: () => void;
  onClearRigFocus: () => void;
  onGoToShop: (initialSection?: 'rigs' | 'utilities') => void;
  onGoToFoundry: () => void;
  onVentCore: () => void;
  onBoostRig: (rigId: string) => void;
  onSellRig: (rigId: string) => void;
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

export function WorksTab({
  mode,
  state,
  shopFocus,
  rigFocus,
  onClearShopFocus,
  onClearRigFocus,
  onGoToShop,
  onGoToFoundry,
  onVentCore,
  onBoostRig,
  onSellRig,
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
  const shopSubScrollRef = useRef<Record<'rigs' | 'utilities', number>>({
    rigs: 0,
    utilities: 0,
  });
  const pendingShopSubScrollRef = useRef<number | null>(null);
  const [shopFilter, setShopFilter] = useState<'all' | 'affordable' | SectorId>('all');
  const [showFullyMinedShopRigs, setShowFullyMinedShopRigs] = useState<boolean>(false);
  const [showLockedShopRigs, setShowLockedShopRigs] = useState<boolean>(false);
  const [fleetSectorFilter, setFleetSectorFilter] = useState<'all' | SectorId>('all');
  const [fleetUpgradeFilter, setFleetUpgradeFilter] = useState<FleetUpgradeFilter>('all');
  const [openConfigRigs, setOpenConfigRigs] = useState<Record<string, boolean>>({});
  const [openUpgradeRigs, setOpenUpgradeRigs] = useState<Record<string, boolean>>({});
  const [selectedModuleSlot, setSelectedModuleSlot] = useState<Record<string, number>>({});
  const [shopSelectedTarget, setShopSelectedTarget] = useState<Partial<Record<SiteId, string>>>({});

  const handleSwitchShopSection = (nextSection: 'rigs' | 'utilities') => {
    if (nextSection === shopSection) return;
    telemetry.logUserAction(
      'shop_section_switch',
      { from: shopSection, to: nextSection },
      state
    );
    shopSubScrollRef.current[shopSection] = window.scrollY;
    pendingShopSubScrollRef.current = shopSubScrollRef.current[nextSection] ?? 0;
    setShopSection(nextSection);
  };

  const handleSelectShopFilter = (nextFilter: 'all' | 'affordable' | SectorId) => {
    if (nextFilter !== shopFilter) {
      telemetry.logUserAction(
        'shop_filter_change',
        { from: shopFilter, to: nextFilter },
        state
      );
    }
    setShopFilter(nextFilter);
    onClearShopFocus();
  };

  const handleToggleFullyMinedSection = () => {
    setShowFullyMinedShopRigs((prev) => {
      const next = !prev;
      telemetry.logUserAction(
        'toggle_shop_section',
        { section: 'fully_mined', open: next },
        state
      );
      return next;
    });
  };

  const handleToggleLockedSection = () => {
    setShowLockedShopRigs((prev) => {
      const next = !prev;
      telemetry.logUserAction(
        'toggle_shop_section',
        { section: 'future_rigs', open: next },
        state
      );
      return next;
    });
  };

  const handleSelectFleetSectorFilter = (nextSector: 'all' | SectorId) => {
    if (nextSector !== fleetSectorFilter) {
      telemetry.logUserAction(
        'fleet_sector_filter',
        { from: fleetSectorFilter, to: nextSector },
        state
      );
    }
    setFleetSectorFilter(nextSector);
  };

  const handleSelectFleetUpgradeFilter = (nextFilter: FleetUpgradeFilter) => {
    if (nextFilter !== fleetUpgradeFilter) {
      telemetry.logUserAction(
        'fleet_upgrade_filter',
        { from: fleetUpgradeFilter, to: nextFilter },
        state
      );
    }
    setFleetUpgradeFilter(nextFilter);
  };

  useLayoutEffect(() => {
    if (pendingShopSubScrollRef.current === null) return;
    const targetY = pendingShopSubScrollRef.current;
    pendingShopSubScrollRef.current = null;
    window.scrollTo(0, targetY);
  }, [shopSection]);
  const [expandedElements, setExpandedElements] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(EXPANDED_ELEMENTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [rigSort, setRigSort] = useState<{ key: RigSortKey; dir: RigSortDir }>(() => {
    try {
      const raw = localStorage.getItem(RIG_SORT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { key?: unknown; dir?: unknown };
        const validKeys: RigSortKey[] = [
          'progression',
          'atomic',
          'alpha',
          'speed',
          'profit',
          'stock',
          'mw',
        ];
        const key = validKeys.includes(parsed.key as RigSortKey)
          ? (parsed.key as RigSortKey)
          : 'progression';
        const dir: RigSortDir = parsed.dir === 'desc' ? 'desc' : 'asc';
        return { key, dir };
      }
    } catch {
      // ignore
    }
    return { key: 'progression', dir: 'asc' };
  });

  const persistRigSort = (next: { key: RigSortKey; dir: RigSortDir }) => {
    try {
      localStorage.setItem(RIG_SORT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSelectSortKey = (key: RigSortKey) => {
    setRigSort((prev) => {
      const next: { key: RigSortKey; dir: RigSortDir } =
        prev.key === key
          ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
          : { key, dir: DEFAULT_SORT_DIR_BY_KEY[key] };
      persistRigSort(next);
      telemetry.logUserAction('rig_sort_change', { key: next.key, dir: next.dir }, state);
      return next;
    });
  };

  const handleToggleSortDir = () => {
    setRigSort((prev) => {
      const next: { key: RigSortKey; dir: RigSortDir } = {
        key: prev.key,
        dir: prev.dir === 'asc' ? 'desc' : 'asc',
      };
      persistRigSort(next);
      telemetry.logUserAction('rig_sort_change', { key: next.key, dir: next.dir }, state);
      return next;
    });
  };

  const persistExpandedElements = (next: Record<string, boolean>) => {
    try {
      localStorage.setItem(EXPANDED_ELEMENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleRigConfigOpen = (rigId: string) => {
    setOpenConfigRigs((prev) => {
      const nextOpen = !prev[rigId];
      telemetry.logUserAction('toggle_rig_config', { rigId, open: nextOpen }, state);
      if (nextOpen) {
        setOpenUpgradeRigs((u) => (u[rigId] ? { ...u, [rigId]: false } : u));
      }
      return { ...prev, [rigId]: nextOpen };
    });
  };

  const toggleRigUpgradeOpen = (rigId: string) => {
    setOpenUpgradeRigs((prev) => {
      const nextOpen = !prev[rigId];
      telemetry.logUserAction('toggle_rig_upgrade', { rigId, open: nextOpen }, state);
      if (nextOpen) {
        setOpenConfigRigs((c) => (c[rigId] ? { ...c, [rigId]: false } : c));
      }
      return { ...prev, [rigId]: nextOpen };
    });
  };

  const toggleElementExpanded = (symbol: string) => {
    setExpandedElements((prev) => {
      const nextExpanded = !prev[symbol];
      telemetry.logUserAction(
        'toggle_element_ledger',
        { symbol, expanded: nextExpanded },
        state
      );
      const next = { ...prev, [symbol]: nextExpanded };
      persistExpandedElements(next);
      if (!nextExpanded) {
        setOpenConfigRigs((cur) => {
          const updated = { ...cur };
          for (const r of state.rigs) {
            if (r.targetSymbol === symbol) delete updated[r.id];
          }
          return updated;
        });
        setOpenUpgradeRigs((cur) => {
          const updated = { ...cur };
          for (const r of state.rigs) {
            if (r.targetSymbol === symbol) delete updated[r.id];
          }
          return updated;
        });
      }
      return next;
    });
  };

  const obtainableSet = new Set(getObtainableElements(state));
  const activeMinedSymbols = new Set(state.rigs.map((r) => r.targetSymbol));

  const isSiteFullyMined = (siteId: SiteId): boolean => {
    const compatible = ELEMENTS_BY_SITE[siteId] ?? [];
    return compatible.length > 0 && compatible.every((el) => activeMinedSymbols.has(el.symbol));
  };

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

    // Auto-expand the top Fully Mined section if the focused rig type is collapsed there
    const focusCompatible = ELEMENTS_BY_SITE[shopFocus.siteId] ?? [];
    const minedNow = new Set(state.rigs.map((r) => r.targetSymbol));
    if (
      focusCompatible.length > 0 &&
      focusCompatible.every((el) => minedNow.has(el.symbol))
    ) {
      setShowFullyMinedShopRigs(true);
    }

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

  // Expand the focused rig's element ledger row & scroll directly to that rig
  useEffect(() => {
    if (!rigFocus || mode !== 'rigs') return;
    setFleetSectorFilter('all');
    setFleetUpgradeFilter('all');
    const focusedRig = state.rigs.find((r) => r.id === rigFocus.rigId);
    if (focusedRig) {
      setExpandedElements((prev) => {
        if (prev[focusedRig.targetSymbol]) return prev;
        const next = { ...prev, [focusedRig.targetSymbol]: true };
        persistExpandedElements(next);
        return next;
      });
    }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const elementGroupsMap = new Map<
    string,
    {
      el: ElementDef;
      site: SiteDef;
      rigs: OwnedRig[];
      totalRate: number;
      totalProfit: number;
      totalMW: number;
    }
  >();
  for (const rig of visibleFleetRigs) {
    const el = ELEMENT_BY_SYMBOL[rig.targetSymbol];
    const site = SITE_BY_ID[rig.siteId];
    if (!el || !site) continue;
    let grp = elementGroupsMap.get(el.symbol);
    if (!grp) {
      grp = { el, site, rigs: [], totalRate: 0, totalProfit: 0, totalMW: 0 };
      elementGroupsMap.set(el.symbol, grp);
    }
    grp.rigs.push(rig);
    grp.totalRate += getElementMiningRatePerMin(
      state,
      rig.siteId,
      rig.level,
      rig.targetSymbol,
      getRigActiveModules(rig)
    );
    grp.totalProfit += getRigAutoSellProfitPerMin(state, rig);
    grp.totalMW += getRigPowerMW(state, rig);
  }

  const dirMult = rigSort.dir === 'asc' ? 1 : -1;
  const siteOrderMap = new Map<SiteId, number>(SITES.map((s, idx) => [s.id, idx]));

  const sectorElementGroups = Array.from(elementGroupsMap.values())
    .map((g) => {
      const sortedRigs = [...g.rigs].sort((a, b) => {
        if (rigSort.key === 'speed') {
          const rateA = getElementMiningRatePerMin(
            state,
            a.siteId,
            a.level,
            a.targetSymbol,
            getRigActiveModules(a)
          );
          const rateB = getElementMiningRatePerMin(
            state,
            b.siteId,
            b.level,
            b.targetSymbol,
            getRigActiveModules(b)
          );
          if (Math.abs(rateA - rateB) > 1e-6) return (rateA - rateB) * dirMult;
        } else if (rigSort.key === 'profit') {
          const profA = getRigAutoSellProfitPerMin(state, a);
          const profB = getRigAutoSellProfitPerMin(state, b);
          if (Math.abs(profA - profB) > 1e-6) return (profA - profB) * dirMult;
        } else if (rigSort.key === 'mw') {
          const mwA = getRigPowerMW(state, a);
          const mwB = getRigPowerMW(state, b);
          if (mwA !== mwB) return (mwA - mwB) * dirMult;
        }
        return a.rigNumber - b.rigNumber;
      });
      const allRigsMaxed =
        sortedRigs.length > 0 && sortedRigs.every((rig) => rig.level >= g.site.maxLevel);
      return {
        el: g.el,
        site: g.site,
        rigs: sortedRigs,
        allRigsMaxed,
        totalRate: g.totalRate,
        totalProfit: g.totalProfit,
        totalMW: g.totalMW,
      };
    })
    .sort((a, b) => {
      let cmp = 0;
      switch (rigSort.key) {
        case 'progression': {
          const siteDiff =
            (siteOrderMap.get(a.site.id) ?? 999) - (siteOrderMap.get(b.site.id) ?? 999);
          cmp = siteDiff !== 0 ? siteDiff : a.el.z - b.el.z;
          break;
        }
        case 'atomic':
          cmp = a.el.z - b.el.z;
          break;
        case 'alpha':
          cmp = a.el.name.localeCompare(b.el.name);
          break;
        case 'speed':
          cmp = a.totalRate - b.totalRate;
          break;
        case 'profit':
          cmp = a.totalProfit - b.totalProfit;
          break;
        case 'stock':
          cmp = (state.inventory[a.el.symbol] ?? 0) - (state.inventory[b.el.symbol] ?? 0);
          break;
        case 'mw':
          cmp = a.totalMW - b.totalMW;
          break;
      }
      if (Math.abs(cmp) > 1e-6) return cmp * dirMult;
      return a.el.z - b.el.z;
    });

  const maxedElementGroupCount = sectorElementGroups.filter((g) => g.allRigsMaxed).length;
  const upgradeFilterCounts = {
    all: sectorElementGroups.length,
    upgradeable: sectorElementGroups.length - maxedElementGroupCount,
    maxed: maxedElementGroupCount,
  };

  const elementGroups = sectorElementGroups
    .filter((g) => {
      if (fleetUpgradeFilter === 'maxed') return g.allRigsMaxed;
      if (fleetUpgradeFilter === 'upgradeable') return !g.allRigsMaxed;
      return true;
    })
    .map(({ el, site, rigs }) => ({ el, site, rigs }));

  const visibleRigCount = elementGroups.reduce((sum, g) => sum + g.rigs.length, 0);

  const setAllVisibleElementsExpanded = (expanded: boolean) => {
    telemetry.logUserAction(
      'toggle_all_elements_ledger',
      { expanded, count: elementGroups.length },
      state
    );
    setExpandedElements((prev) => {
      const next = { ...prev };
      for (const g of elementGroups) {
        next[g.el.symbol] = expanded;
      }
      persistExpandedElements(next);
      return next;
    });
    if (!expanded) {
      setOpenConfigRigs({});
      setOpenUpgradeRigs({});
    }
  };

  const visibleShopSites = SITES.filter((site) => {
    if (shopFilter === 'all') return true;
    if (shopFilter === 'affordable') {
      const owned = getRigsBySite(state, site.id).length;
      return owned < site.maxRigs && canAffordCost(state, getEffectiveBuyRigCost(state, site.id, owned));
    }
    return site.sector === shopFilter;
  });

  const fullyMinedShopSites: SiteDef[] = [];
  const readyShopSites: SiteDef[] = [];
  const lockedShopSites: { site: SiteDef; missingSymbols: string[] }[] = [];
  for (const site of visibleShopSites) {
    if (isSiteFullyMined(site.id)) {
      fullyMinedShopSites.push(site);
      continue;
    }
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
            const inSweetSpot = isAcceleratorThermalSweetSpot(state);
            const canVentNow = state.acceleratorOverheated || state.acceleratorHeat >= 50;
            return (
              <div className="retro-box px-3 py-2 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-base">
                  <span className="font-pixel text-[8px] sm:text-[9px] text-[#cc2936]">
                    CYCLOTRON CORE TEMP
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {inSweetSpot && (
                      <span className="px-1.5 py-0.5 bg-[#ffe066] border border-[#7a4b00] font-pixel text-[6px] text-[#211604]">
                        ⚡ SWEET SPOT: +20% SPEED
                      </span>
                    )}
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
                <div className="gauge-track relative">
                  <div
                    className={
                      state.acceleratorOverheated || state.acceleratorHeat > 85
                        ? 'gauge-fill-red'
                        : inSweetSpot
                        ? 'gauge-fill-yellow'
                        : 'gauge-fill-green'
                    }
                    style={{ width: `${Math.round(state.acceleratorHeat)}%` }}
                  />
                  {/* 50%-85% Optimal Thermal Sweet Spot Zone Markers */}
                  <div
                    aria-hidden="true"
                    title="Optimal 50%-85% Thermal Sweet Spot (+20% Accelerator Speed)"
                    className="pointer-events-none absolute top-0 bottom-0 border-x-2 border-dashed border-[#ffe066]/90 bg-[#ffe066]/10"
                    style={{ left: '50%', width: '35%' }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-[#506070]">
                  <span>
                    Heat Gen: <strong className="text-[#cc2936]">{heatGen.toFixed(1)}/s</strong> •
                    Cooling: <strong className="text-[#2968b8]">{heatCool.toFixed(1)}/s</strong> •
                    50–85% = <strong className="text-[#99610b]">+20% Speed</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    {canVentNow && (
                      <button
                        type="button"
                        onClick={onVentCore}
                        className={`retro-btn px-2 py-1 text-[7px] ${
                          state.acceleratorOverheated ? 'retro-btn-red' : 'retro-btn-gold'
                        }`}
                      >
                        VENT CORE (-35%)
                      </button>
                    )}
                    {isHeating && (
                      <button
                        type="button"
                        onClick={() => {
                          setShopSection('utilities');
                          onGoToShop('utilities');
                        }}
                        className="text-[#2968b8] font-bold underline cursor-pointer"
                      >
                        Upgrade Cooling ▸
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          <ProductionLedger
            state={state}
            elementGroups={elementGroups}
            visibleRigCount={visibleRigCount}
            fleetSectorFilter={fleetSectorFilter}
            onSelectSectorFilter={handleSelectFleetSectorFilter}
            fleetUpgradeFilter={fleetUpgradeFilter}
            onSelectUpgradeFilter={handleSelectFleetUpgradeFilter}
            upgradeFilterCounts={upgradeFilterCounts}
            sortKey={rigSort.key}
            sortDir={rigSort.dir}
            onSelectSortKey={handleSelectSortKey}
            onToggleSortDir={handleToggleSortDir}
            expandedElements={expandedElements}
            onToggleElementExpanded={toggleElementExpanded}
            onSetAllExpanded={setAllVisibleElementsExpanded}
            openConfigRigs={openConfigRigs}
            openUpgradeRigs={openUpgradeRigs}
            selectedModuleSlot={selectedModuleSlot}
            onToggleRigConfig={toggleRigConfigOpen}
            onToggleRigUpgrade={toggleRigUpgradeOpen}
            onSelectModuleSlot={(rigId, slotIdx) =>
              setSelectedModuleSlot((prev) => ({ ...prev, [rigId]: slotIdx }))
            }
            rigFocus={rigFocus}
            isBrownout={isBrownout}
            onBoostRig={onBoostRig}
            onSellRig={onSellRig}
            onToggleRigAutoSell={onToggleRigAutoSell}
            onSetRigAutoSellThreshold={onSetRigAutoSellThreshold}
            onEquipRigModule={onEquipRigModule}
            onLevelUpRig={onLevelUpRig}
            onInspectElement={onInspectElement}
            onInspectRequirement={onInspectRequirement}
            onGoToFoundry={onGoToFoundry}
          />

          <button
            onClick={() => {
              setShopSection('rigs');
              onGoToShop('rigs');
            }}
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
              onClick={() => handleSwitchShopSection('rigs')}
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
              onClick={() => handleSwitchShopSection('utilities')}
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
                  onClick={() => handleSelectShopFilter('all')}
                  className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                    shopFilter === 'all' ? 'bg-[#2968b8] text-white' : 'bg-[#f8f7ee] text-[#182028]'
                  }`}
                >
                  ALL ({SITES.length})
                </button>
                <button
                  onClick={() => handleSelectShopFilter('affordable')}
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
                      onClick={() => handleSelectShopFilter(sec.id)}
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
                    shopSelectedTarget[site.id] ??
                    compatible.find((e) => !activeMinedSymbols.has(e.symbol))?.symbol ??
                    compatible[0]?.symbol ??
                    site.defaultTarget;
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
                            {isAcceleratorSite(site.id) && (() => {
                              const addHeat = getRigHeatGenForLevel(state, site.id, 1);
                              const projNet =
                                getAcceleratorHeatGenPerSec(state) +
                                addHeat -
                                getAcceleratorCoolingPerSec(state);
                              const willHeat = projNet > 0.05;
                              return (
                                <>
                                  <span className="font-bold text-[#a61c3c]">
                                    Heat: +{addHeat.toFixed(1)}/s
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 border font-pixel text-[6px] leading-none self-center ${
                                      willHeat
                                        ? 'bg-[#ffe0e3] border-[#cc2936] text-[#9c1a25]'
                                        : 'bg-[#d8f5de] border-[#0c4a1c] text-[#04240d]'
                                    }`}
                                  >
                                    {willHeat
                                      ? `NET +${projNet.toFixed(1)}/s ▲`
                                      : `NET STABLE (${Math.abs(projNet).toFixed(1)}/s SPARE)`}
                                  </span>
                                </>
                              );
                            })()}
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
                            PICK ELEMENT TO MINE ({compatible.length} COMPATIBLE • LOCKED AFTER BUY):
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
                                // Clear manual selection so the picker auto-advances to the next unmined element
                                setShopSelectedTarget((prev) => {
                                  if (!(site.id in prev)) return prev;
                                  const next = { ...prev };
                                  delete next[site.id];
                                  return next;
                                });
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
                    {fullyMinedShopSites.length > 0 && (
                      <div className="space-y-3">
                        <div
                          onClick={handleToggleFullyMinedSection}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleToggleFullyMinedSection();
                            }
                          }}
                          className="retro-box bg-[#dff4e3] p-3 flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-pixel text-[9px] sm:text-[10px] text-[#0f471e] leading-relaxed">
                              ✓ ALL ELEMENTS MINING ({fullyMinedShopSites.length})
                            </div>
                            <div className="text-sm text-[#235c32] leading-snug">
                              Every compatible element is already being mined — expand to buy extra rigs
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFullyMinedSection();
                            }}
                            className="retro-btn retro-btn-cream px-2.5 py-1.5 text-[8px] shrink-0"
                          >
                            {showFullyMinedShopRigs ? 'HIDE ▲' : 'SHOW ▾'}
                          </button>
                        </div>

                        {showFullyMinedShopRigs &&
                          fullyMinedShopSites.map((site) => renderShopRigCard(site))}
                      </div>
                    )}

                    {readyShopSites.length > 0 ? (
                      readyShopSites.map((site) => renderShopRigCard(site))
                    ) : (
                      <div className="retro-box p-3 text-center text-base text-[#506070]">
                        {fullyMinedShopSites.length > 0 && lockedShopSites.length === 0
                          ? 'Every rig type here already has all compatible elements mining — expand the section above to buy extra rigs.'
                          : fullyMinedShopSites.length > 0
                          ? 'All unlocked rig types here are already mining every element — expand above for extra rigs, or expand Future Rigs below.'
                          : 'No rigs in this filter have all required source rigs owned yet — expand Future Rigs below to preview them.'}
                      </div>
                    )}

                    {lockedShopSites.length > 0 && (
                      <div className="space-y-3 pt-1">
                        <div
                          onClick={handleToggleLockedSection}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleToggleLockedSection();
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
                              handleToggleLockedSection();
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
