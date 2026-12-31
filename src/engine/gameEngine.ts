import { ELEMENTS, ELEMENT_BY_SYMBOL, ELEMENTS_BY_SITE, TOTAL_ELEMENTS } from '../data/elements';
import {
  MEGA_PROJECTS,
  MEGA_PROJECT_BY_ID,
  PERIOD8_BY_SYMBOL,
  PERIOD8_ELEMENTS,
  TROPHIES,
  TROPHY_BY_ID,
} from '../data/endgameConfig';
import {
  COMPOUNDS,
  COMPOUND_BY_ID,
  LANDMARK_BY_ID,
} from '../data/foundryConfig';
import {
  BASE_POWER_CAPACITY_MW,
  CONTRACT_TEMPLATES,
  POWER_PER_FISSION_MW,
  POWER_PER_FUSION_MW,
  POWER_PER_GENERATOR_MW,
  POWER_PER_GEOTHERMAL_MW,
  SITE_BY_ID,
  UPGRADES,
  UPGRADE_BY_ID,
  getBuyRigCost,
  getRigLevelUpCost,
} from '../data/gameConfig';
import type {
  CompoundId,
  ElementDef,
  ElementHistoryPoint,
  GameState,
  LandmarkId,
  MarketEntry,
  MegaProjectId,
  MunicipalContract,
  OfflineReport,
  OwnedRig,
  Period8Symbol,
  ResourceCost,
  SiteId,
  TrophyId,
  UpgradeId,
} from '../types/game';

export const SAVE_STORAGE_KEY = 'mendeleev_municipal_works_v1';
export const MARKET_TICK_MS = 15_000;
export const MAX_HISTORY_POINTS = 48;
export const OFFLINE_SUMMARY_THRESHOLD_SEC = 180; // Show summary modal after 3+ minutes inactive
const SAVE_VERSION = 4;

const LEGACY_SITE_MAP: Record<string, SiteId> = {
  quarry: 'surface_quarry',
  brine: 'brine_pond',
  air: 'air_tower',
  deep_drill: 'titanium_bore',
  accelerator: 'isotope_breeder',
};

/* ==================== LANDMARK, MEGA-PROJECT, PERIOD 8 & MODULE PERK HELPERS ==================== */

export function isEndgameUnlocked(state: GameState): boolean {
  return state.discovered.length >= TOTAL_ELEMENTS;
}

export function getMegaProjectStage(state: GameState, id: MegaProjectId): number {
  const raw = state.megaProjects?.[id] ?? 0;
  const maxStage = MEGA_PROJECT_BY_ID[id]?.stages.length ?? 4;
  return Math.max(0, Math.min(maxStage, Math.floor(raw)));
}

export function getTotalMegaProjectStages(state: GameState): number {
  return MEGA_PROJECTS.reduce((sum, p) => sum + getMegaProjectStage(state, p.id), 0);
}

export function getPeriod8DiscoveredCount(state: GameState): number {
  return Array.isArray(state.period8Discovered) ? state.period8Discovered.length : 0;
}

/**
 * Each unique Period 8 element discovered grants +5% Global Speed and +5% Market/Auto-Sell Cash (up to +40% at 8/8).
 */
export function getPeriod8ResonanceBonus(state: GameState): number {
  return getPeriod8DiscoveredCount(state) * 0.05;
}

export function hasLandmark(state: GameState, id: LandmarkId): boolean {
  return Array.isArray(state.landmarks) && state.landmarks.includes(id);
}

export function getLandmarkBonusPowerMW(state: GameState): number {
  return (
    (hasLandmark(state, 'battery_bank') ? 250 : 0) +
    (hasLandmark(state, 'tokamak_dome') ? 600 : 0) +
    getMegaProjectStage(state, 'fusion_ring') * 400
  );
}

export function getLandmarkGlobalSpeedMultiplier(state: GameState): number {
  return (
    1 +
    (hasLandmark(state, 'water_tower') ? 0.1 : 0) +
    (hasLandmark(state, 'tokamak_dome') ? 0.25 : 0) +
    getMegaProjectStage(state, 'orbital_elevator') * 0.1 +
    getPeriod8ResonanceBonus(state)
  );
}

export function getLandmarkPowerSavingsFactor(state: GameState): number {
  return hasLandmark(state, 'cryo_observatory') ? 0.85 : 1;
}

export function getLandmarkHeatFactor(state: GameState): number {
  return hasLandmark(state, 'cryo_observatory') ? 0.75 : 1;
}

export function getAcceleratorHeatFactor(state: GameState): number {
  const heliumCut = 1 - Math.min(0.4, (state.upgrades.liquid_helium_chiller ?? 0) * 0.04);
  const magCut = 1 - Math.min(0.5, (state.upgrades.magnetic_heat_sink ?? 0) * 0.05);
  return getLandmarkHeatFactor(state) * heliumCut * magCut;
}

export function getAcceleratorCoolingPerSec(state: GameState): number {
  return (
    (state.upgrades.cryo ?? 0) * 2.4 +
    (state.upgrades.liquid_helium_chiller ?? 0) * 4.5 +
    (state.upgrades.magnetic_heat_sink ?? 0) * 8.0 +
    getMegaProjectStage(state, 'fusion_ring') * 8.0
  );
}

export const BASE_ACCELERATOR_HEAT_PER_RIG = 1.6;

export function getRigModuleSlotCount(level: number): number {
  if (level >= 5) return 3;
  if (level >= 3) return 2;
  return 1;
}

/**
 * Every rig level up reduces its MW power draw by 12% (Lv.1 = 100%, Lv.2 = 88%, Lv.3 = 76%, Lv.4 = 64%, Lv.5 = 52%).
 */
export function getRigLevelPowerFactor(level: number): number {
  return Math.max(0.4, Number((1 - Math.max(0, level - 1) * 0.12).toFixed(2)));
}

/**
 * Every Accelerator rig level up reduces its Cyclotron heat generation by 15% (Lv.1 = 100%, Lv.5 = 40%).
 */
export function getRigLevelHeatFactor(level: number): number {
  return Math.max(0.35, Number((1 - Math.max(0, level - 1) * 0.15).toFixed(2)));
}

export function getRigModules(
  rig: Pick<OwnedRig, 'level' | 'moduleId' | 'modules'>
): (CompoundId | null)[] {
  const slotCount = getRigModuleSlotCount(rig.level);
  const slots: (CompoundId | null)[] = Array.from({ length: slotCount }, () => null);
  if (Array.isArray(rig.modules)) {
    for (let i = 0; i < Math.min(slotCount, rig.modules.length); i++) {
      const m = rig.modules[i];
      if (m && m in COMPOUND_BY_ID) {
        slots[i] = m;
      }
    }
  } else if (rig.moduleId && rig.moduleId in COMPOUND_BY_ID) {
    slots[0] = rig.moduleId;
  }
  return slots;
}

export function getRigActiveModules(
  rig: Pick<OwnedRig, 'level' | 'moduleId' | 'modules'>
): CompoundId[] {
  return getRigModules(rig).filter((m): m is CompoundId => m !== null);
}

export function getRigModulesHeatFactor(modules?: (CompoundId | null)[]): number {
  if (!modules || modules.length === 0) return 1;
  let reduction = 0;
  for (const m of modules) {
    if (m) reduction += COMPOUND_BY_ID[m]?.moduleEffect.heatReduction ?? 0;
  }
  return Math.max(0.55, 1 - reduction);
}

export function getRigHeatGenForLevel(
  state: GameState,
  siteId: SiteId,
  level: number,
  modules?: (CompoundId | null)[]
): number {
  if (!isAcceleratorSite(siteId)) return 0;
  const baseHeat = SITE_BY_ID[siteId]?.baseHeatPerSec ?? BASE_ACCELERATOR_HEAT_PER_RIG;
  return (
    baseHeat *
    getRigLevelHeatFactor(level) *
    getAcceleratorHeatFactor(state) *
    getRigModulesHeatFactor(modules)
  );
}

export function getRigHeatGenPerSec(state: GameState, rig: OwnedRig): number {
  return getRigHeatGenForLevel(state, rig.siteId, rig.level, getRigActiveModules(rig));
}

export function getAcceleratorHeatGenPerSec(state: GameState): number {
  let total = 0;
  for (const r of state.rigs) {
    if (isAcceleratorSite(r.siteId)) {
      total += getRigHeatGenPerSec(state, r);
    }
  }
  return total;
}

export function getLandmarkRigCostMultiplier(state: GameState): number {
  return hasLandmark(state, 'titanium_bridge') ? 0.88 : 1;
}

export function getMarketMaxMultiplier(state: GameState): number {
  return hasLandmark(state, 'optic_spire') ? 1.85 : 1.6;
}

export function getRigModulesSpeedMultiplier(modules?: (CompoundId | null)[]): number {
  if (!modules || modules.length === 0) return 1;
  let bonus = 0;
  for (const m of modules) {
    if (m) bonus += COMPOUND_BY_ID[m]?.moduleEffect.speedBonus ?? 0;
  }
  return 1 + bonus;
}

export function getRigModulesPowerFactor(modules?: (CompoundId | null)[]): number {
  if (!modules || modules.length === 0) return 1;
  let delta = 0;
  for (const m of modules) {
    if (!m) continue;
    const eff = COMPOUND_BY_ID[m]?.moduleEffect;
    if (!eff) continue;
    delta -= eff.powerSavings ?? 0;
    delta += eff.powerDrawBonus ?? 0;
  }
  return Math.max(0.35, 1 + delta);
}

export function getRigModulesAutoSellMultiplier(modules?: (CompoundId | null)[]): number {
  if (!modules || modules.length === 0) return 1;
  let bonus = 0;
  for (const m of modules) {
    if (m) bonus += COMPOUND_BY_ID[m]?.moduleEffect.autoSellBonus ?? 0;
  }
  return 1 + bonus;
}

export function getEffectiveBuyRigCost(
  state: GameState,
  siteId: SiteId,
  existingCountOfSite: number
): ResourceCost {
  const base = getBuyRigCost(siteId, existingCountOfSite);
  const mult = getLandmarkRigCostMultiplier(state);
  if (mult === 1 || !base.cash) return base;
  return {
    ...base,
    cash: Math.max(1, Math.round(base.cash * mult)),
  };
}

export function getEffectiveRigLevelUpCost(
  state: GameState,
  siteId: SiteId,
  nextLevel: number
): ResourceCost {
  const base = getRigLevelUpCost(siteId, nextLevel);
  const mult = getLandmarkRigCostMultiplier(state);
  if (mult === 1 || !base.cash) return base;
  return {
    ...base,
    cash: Math.max(1, Math.round(base.cash * mult)),
  };
}

export function getCompoundSellPrice(state: GameState, compoundId: CompoundId): number {
  const def = COMPOUND_BY_ID[compoundId];
  if (!def) return 1;
  const mintMult = hasLandmark(state, 'assay_mint') ? 1.3 : 1;
  return Math.max(1, Math.round(def.baseSellValue * getCashYieldMultiplier(state) * mintMult));
}

export function getCompoundCraftCost(compoundId: CompoundId, qty = 1): ResourceCost {
  const def = COMPOUND_BY_ID[compoundId];
  const count = Math.max(1, Math.floor(qty));
  const elements: Record<string, number> = {};
  for (const [sym, amt] of Object.entries(def.ingredients)) {
    elements[sym] = amt * count;
  }
  return {
    cash: def.craftCash * count,
    elements,
  };
}

export function getMaxCraftableCompound(state: GameState, compoundId: CompoundId): number {
  const def = COMPOUND_BY_ID[compoundId];
  if (!def) return 0;
  let maxQty = def.craftCash > 0 ? Math.floor(state.cash / def.craftCash) : 9999;
  for (const [sym, req] of Object.entries(def.ingredients)) {
    if (req <= 0) continue;
    maxQty = Math.min(maxQty, Math.floor((state.inventory[sym] ?? 0) / req));
  }
  return Math.max(0, maxQty);
}

/**
 * Every rig type has at most 4 compatible elements, all available immediately from Level 1.
 * Upgrading a rig improves MW/heat efficiency and unlocks extra Foundry module slots at Lv.3 & Lv.5.
 */
export function getCompatibleElements(siteId: SiteId): ElementDef[] {
  return ELEMENTS_BY_SITE[siteId] ?? [];
}

export function getRigsBySite(state: GameState, siteId: SiteId): OwnedRig[] {
  return state.rigs.filter((r) => r.siteId === siteId);
}

export function isAcceleratorSite(siteId: SiteId): boolean {
  return SITE_BY_ID[siteId]?.sector === 'accelerator';
}

export function getRigModulesBonusPowerMW(state: GameState): number {
  let bonus = 0;
  for (const rig of state.rigs) {
    for (const modId of getRigActiveModules(rig)) {
      bonus += COMPOUND_BY_ID[modId]?.moduleEffect.bonusPowerMW ?? 0;
    }
  }
  return bonus;
}

export function getMaxPowerMW(state: GameState): number {
  return (
    BASE_POWER_CAPACITY_MW +
    (state.upgrades.generators ?? 0) * POWER_PER_GENERATOR_MW +
    (state.upgrades.geothermal_plants ?? 0) * POWER_PER_GEOTHERMAL_MW +
    (state.upgrades.fission_reactors ?? 0) * POWER_PER_FISSION_MW +
    (state.upgrades.fusion_reactors ?? 0) * POWER_PER_FUSION_MW +
    getLandmarkBonusPowerMW(state) +
    getRigModulesBonusPowerMW(state)
  );
}

/**
 * Running Particle Accelerators in the 50%-85% thermal sweet spot (without tripping 100% overheat)
 * grants a +20% synthesis speed overclock bonus.
 */
export function isAcceleratorThermalSweetSpot(state: GameState): boolean {
  return (
    !state.acceleratorOverheated &&
    state.acceleratorHeat >= 50 &&
    state.acceleratorHeat <= 85 &&
    state.rigs.some((r) => isAcceleratorSite(r.siteId))
  );
}

export function getAcceleratorThermalSpeedMultiplier(state: GameState): number {
  return isAcceleratorThermalSweetSpot(state) ? 1.2 : 1;
}

export function getTransmissionSavingsFactor(state: GameState): number {
  return 1 - Math.min(0.42, state.upgrades.transmission * 0.07);
}

export const MIN_COMBINED_POWER_FACTOR = 0.3;

export function getRigPowerMWForLevel(
  state: GameState,
  siteId: SiteId,
  level: number,
  modules?: (CompoundId | null)[]
): number {
  const site = SITE_BY_ID[siteId];
  const rawFactor =
    getRigLevelPowerFactor(level) *
    getTransmissionSavingsFactor(state) *
    getLandmarkPowerSavingsFactor(state) *
    getRigModulesPowerFactor(modules);
  const factor = Math.max(MIN_COMBINED_POWER_FACTOR, rawFactor);
  return Math.max(1, Math.round(site.basePowerMW * factor));
}

export function getRigPowerMW(state: GameState, rig: OwnedRig): number {
  return getRigPowerMWForLevel(state, rig.siteId, rig.level, getRigActiveModules(rig));
}

export function getUsedPowerMW(state: GameState): number {
  let total = 0;
  for (const rig of state.rigs) {
    total += getRigPowerMW(state, rig);
  }
  return Math.max(0, total);
}

export function getPowerEfficiency(state: GameState): number {
  const used = getUsedPowerMW(state);
  const max = getMaxPowerMW(state);
  if (used <= max || used === 0) return 1;
  return Math.max(0.25, max / used);
}

export function getCashYieldMultiplier(state: GameState): number {
  const base = 1 + state.upgrades.transmission * 0.15;
  const landmarkMult =
    (hasLandmark(state, 'neon_district') ? 1.15 : 1) *
    (1 + getMegaProjectStage(state, 'grand_museum') * 0.15 + getPeriod8ResonanceBonus(state));
  return base * landmarkMult;
}

/**
 * Distinct per-element mining time multiplier within its rig type so each of the
 * 3-4 compatible elements on a rig visibly mines at a different speed based on value & atomic weight.
 */
export function getElementCycleFactor(symbol: string): number {
  const el = ELEMENT_BY_SYMBOL[symbol];
  if (!el) return 1.0;

  const siteElements = [...(ELEMENTS_BY_SITE[el.siteId] ?? [el])].sort(
    (a, b) => a.baseValue - b.baseValue || a.z - b.z
  );
  const rankIdx = Math.max(0, siteElements.findIndex((e) => e.symbol === symbol));
  const spread = siteElements.length > 1 ? rankIdx / (siteElements.length - 1) : 0.5;

  // Deterministic spread from ~0.76x (fastest abundant element on rig) to ~1.58x (slowest rarest on rig)
  const weightNudge = ((el.z % 5) - 2) * 0.03;
  return Number(Math.max(0.7, 0.78 + spread * 0.76 + weightNudge).toFixed(2));
}

export const MINING_PACE_MULTIPLIER = 10;

export function getRigCycleSecForElement(
  state: GameState,
  siteId: SiteId,
  _level: number,
  symbol: string,
  modules?: (CompoundId | null)[]
): number {
  const site = SITE_BY_ID[siteId];
  const drillFactor = Math.max(0.45, 1 - state.upgrades.drills * 0.09);
  const elementFactor = getElementCycleFactor(symbol);
  const powerEff = getPowerEfficiency(state);
  const landmarkSpeed = getLandmarkGlobalSpeedMultiplier(state);
  const moduleSpeed = getRigModulesSpeedMultiplier(modules);
  const thermalSpeed = isAcceleratorSite(siteId)
    ? getAcceleratorThermalSpeedMultiplier(state)
    : 1;
  return Math.max(
    3.0,
    (site.baseCycleSec * MINING_PACE_MULTIPLIER * elementFactor * drillFactor) /
      (powerEff * landmarkSpeed * moduleSpeed * thermalSpeed)
  );
}

export function getExpectedYieldPerCycle(
  state: GameState,
  siteId: SiteId
): number {
  let avg = 1;
  avg += Math.min(1, state.upgrades.drills * 0.2);
  const sector = SITE_BY_ID[siteId]?.sector;
  if (sector === 'air' || sector === 'accelerator') {
    avg += Math.min(1, state.upgrades.cryo * 0.2);
  }
  const doubleChance = Math.min(1, state.upgrades.spectrometer * 0.2);
  avg *= 1 + doubleChance;
  return avg;
}

export function getElementMiningRatePerMin(
  state: GameState,
  siteId: SiteId,
  level: number,
  symbol: string,
  modules?: (CompoundId | null)[]
): number {
  const cycleSec = getRigCycleSecForElement(state, siteId, level, symbol, modules);
  const avgYield = getExpectedYieldPerCycle(state, siteId);
  return (60 / cycleSec) * avgYield;
}

export function getRigCycleSec(state: GameState, rig: OwnedRig): number {
  return getRigCycleSecForElement(
    state,
    rig.siteId,
    rig.level,
    rig.targetSymbol,
    getRigActiveModules(rig)
  );
}

export function getElementMarketPrice(state: GameState, symbol: string): number {
  const el = ELEMENT_BY_SYMBOL[symbol];
  if (!el) return 1;
  const mult = state.market[symbol]?.multiplier ?? 1;
  return Math.max(1, Math.round(el.baseValue * mult * getCashYieldMultiplier(state)));
}

/**
 * Total live mining rate (units/min) for an element across all owned rigs currently targeting it.
 */
export function getCombinedMiningRatePerMin(state: GameState, symbol: string): number {
  let total = 0;
  for (const rig of state.rigs) {
    if (rig.targetSymbol !== symbol) continue;
    if (isAcceleratorSite(rig.siteId) && state.acceleratorOverheated) continue;
    total += getElementMiningRatePerMin(
      state,
      rig.siteId,
      rig.level,
      symbol,
      getRigActiveModules(rig)
    );
  }
  return total;
}

/**
 * Live auto-sell profit rate ($/min) for a single rig.
 * Returns 0 if auto-sell is off, the rig is still stocking up toward its threshold, or an Accelerator is overheated.
 */
export function getRigAutoSellProfitPerMin(state: GameState, rig: OwnedRig): number {
  if (!rig.autoSell) return 0;
  if (isAcceleratorSite(rig.siteId) && state.acceleratorOverheated) return 0;
  const threshold = getRigAutoSellThreshold(rig);
  const ownedStock = state.inventory[rig.targetSymbol] ?? 0;
  if (threshold > 0 && ownedStock < threshold) return 0;
  const activeMods = getRigActiveModules(rig);
  const ratePerMin = getElementMiningRatePerMin(
    state,
    rig.siteId,
    rig.level,
    rig.targetSymbol,
    activeMods
  );
  const unitPrice = getElementMarketPrice(state, rig.targetSymbol);
  return ratePerMin * unitPrice * getRigModulesAutoSellMultiplier(activeMods);
}

export function recordElementHistorySnapshot(
  state: GameState,
  now: number,
  onlyMissing = false
): Record<string, ElementHistoryPoint[]> {
  const tracked = new Set<string>(state.discovered);
  for (const rig of state.rigs) {
    tracked.add(rig.targetSymbol);
  }
  for (const sym of Object.keys(state.elementHistory ?? {})) {
    if (ELEMENT_BY_SYMBOL[sym]) tracked.add(sym);
  }

  let changed = false;
  const next: Record<string, ElementHistoryPoint[]> = { ...(state.elementHistory ?? {}) };

  for (const sym of tracked) {
    const prev = next[sym] ?? [];
    if (onlyMissing && prev.length > 0) continue;

    const point: ElementHistoryPoint = {
      t: now,
      price: getElementMarketPrice(state, sym),
      rate: Number(getCombinedMiningRatePerMin(state, sym).toFixed(2)),
      stock: state.inventory[sym] ?? 0,
    };

    const updated =
      prev.length >= MAX_HISTORY_POINTS
        ? [...prev.slice(prev.length - MAX_HISTORY_POINTS + 1), point]
        : [...prev, point];
    next[sym] = updated;
    changed = true;
  }

  return changed ? next : state.elementHistory;
}

export function canAffordCost(state: GameState, cost: ResourceCost): boolean {
  if (cost.cash && state.cash < cost.cash) return false;
  if (cost.elements) {
    for (const [sym, req] of Object.entries(cost.elements)) {
      if ((state.inventory[sym] ?? 0) < req) return false;
    }
  }
  if (cost.compounds) {
    for (const [cid, req] of Object.entries(cost.compounds)) {
      if (req && (state.compounds?.[cid as CompoundId] ?? 0) < req) return false;
    }
  }
  if (cost.minUpgrade) {
    if (state.upgrades[cost.minUpgrade.id] < cost.minUpgrade.level) return false;
  }
  if (cost.minPowerCapacity) {
    if (getMaxPowerMW(state) < cost.minPowerCapacity) return false;
  }
  return true;
}

export function deductCost(state: GameState, cost: ResourceCost): GameState {
  const nextInv = { ...state.inventory };
  if (cost.elements) {
    for (const [sym, req] of Object.entries(cost.elements)) {
      nextInv[sym] = Math.max(0, (nextInv[sym] ?? 0) - req);
    }
  }
  const nextCompounds: Partial<Record<CompoundId, number>> = { ...(state.compounds ?? {}) };
  if (cost.compounds) {
    for (const [cid, req] of Object.entries(cost.compounds)) {
      if (!req) continue;
      const key = cid as CompoundId;
      nextCompounds[key] = Math.max(0, (nextCompounds[key] ?? 0) - req);
    }
  }
  return {
    ...state,
    cash: Math.max(0, state.cash - (cost.cash ?? 0)),
    inventory: nextInv,
    compounds: nextCompounds,
  };
}

function createInitialMarket(): Record<string, MarketEntry> {
  const market: Record<string, MarketEntry> = {};
  for (const el of ELEMENTS) {
    const mult = Number((0.85 + Math.random() * 0.4).toFixed(2));
    market[el.symbol] = {
      multiplier: mult,
      prevMultiplier: mult,
      trend: 'flat',
    };
  }
  return market;
}

export function tickMarket(
  current: Record<string, MarketEntry>,
  maxMult = 1.6
): Record<string, MarketEntry> {
  const next: Record<string, MarketEntry> = {};
  const center = maxMult > 1.6 ? 1.14 : 1.08;
  for (const el of ELEMENTS) {
    const prev = current[el.symbol]?.multiplier ?? 1.0;
    const pull = (center - prev) * 0.22;
    const swing = (Math.random() - 0.5) * (maxMult > 1.6 ? 0.44 : 0.36);
    const raw = Math.min(maxMult, Math.max(0.7, prev + pull + swing));
    const multiplier = Number(raw.toFixed(2));
    const diff = multiplier - prev;
    const trend: MarketEntry['trend'] =
      diff > 0.02 ? 'up' : diff < -0.02 ? 'down' : 'flat';
    next[el.symbol] = {
      multiplier,
      prevMultiplier: prev,
      trend,
    };
  }
  return next;
}

export function getObtainableElements(state: GameState): string[] {
  const set = new Set<string>();
  for (const rig of state.rigs) {
    set.add(rig.targetSymbol);
  }
  return set.size > 0 ? Array.from(set) : ['Cu'];
}

export function canCompleteContract(
  state: GameState,
  contract: MunicipalContract
): boolean {
  for (const req of contract.requirements) {
    if ((state.inventory[req.symbol] ?? 0) < req.amount) return false;
  }
  if (contract.compoundRequirements) {
    for (const creq of contract.compoundRequirements) {
      if ((state.compounds?.[creq.compoundId] ?? 0) < creq.amount) return false;
    }
  }
  return true;
}

export function generateContract(
  state: GameState,
  avoidTitles: string[] = []
): MunicipalContract {
  const obtainable = getObtainableElements(state);
  const obtainableSet = new Set(obtainable);
  const discoveredSet = new Set(state.discovered);
  const discoveredObtainable = obtainable.filter((s) => discoveredSet.has(s));
  const pool = discoveredObtainable.length >= 2 ? discoveredObtainable : obtainable;

  const repBonus = 1 + Math.min(1.25, state.stats.reputation / 900);
  const availableTemplates = CONTRACT_TEMPLATES.filter((t) => !avoidTitles.includes(t.title));
  const tpl =
    availableTemplates[Math.floor(Math.random() * availableTemplates.length)] ??
    CONTRACT_TEMPLATES[0];

  // Mid/Late-game Foundry Alloy Orders (~35% chance once >= 15 elements discovered and a compound is craftable/owned)
  if (state.discovered.length >= 15 && Math.random() < 0.35) {
    const eligibleCompounds = COMPOUNDS.filter((c) => {
      if ((state.compounds?.[c.id] ?? 0) > 0) return true;
      return Object.keys(c.ingredients).every(
        (sym) => discoveredSet.has(sym) || obtainableSet.has(sym)
      );
    });
    if (eligibleCompounds.length > 0) {
      // Weight toward the player's highest-tier unlocked compounds so late contracts stay lucrative
      const sortedEligible = [...eligibleCompounds].sort((a, b) => b.tier - a.tier);
      const topPool = sortedEligible.slice(0, Math.min(3, sortedEligible.length));
      const chosen = topPool[Math.floor(Math.random() * topPool.length)];
      const qty =
        chosen.tier <= 2
          ? 2 + Math.floor(Math.random() * 2) // 2-3
          : chosen.tier === 3
          ? 1 + Math.floor(Math.random() * 2) // 1-2
          : 1 + (Math.random() < 0.35 ? 1 : 0); // 1-2

      // Optionally pair with 1 raw element from the pool
      const extraReq: { symbol: string; amount: number }[] = [];
      if (pool.length > 0 && Math.random() < 0.5) {
        const sym = pool[Math.floor(Math.random() * pool.length)];
        const el = ELEMENT_BY_SYMBOL[sym];
        if (el) {
          const elQty = el.tier <= 2 ? 8 : el.tier === 3 ? 4 : 2;
          extraReq.push({ symbol: sym, amount: elQty });
        }
      }

      const compBase = chosen.baseSellValue * qty;
      const elBase = extraReq.reduce(
        (sum, r) => sum + (ELEMENT_BY_SYMBOL[r.symbol]?.baseValue ?? 0) * r.amount,
        0
      );
      // Pays 2.2x-2.6x compound base sell value (beating straight Foundry liquidation!)
      const cashReward = Math.max(
        400,
        Math.round((compBase * (2.2 + Math.random() * 0.4) + elBase * 2.0) * repBonus)
      );
      const reputationReward = 18 + chosen.tier * 10;

      return {
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: `Foundry Order: ${tpl.title}`,
        flavor: `Priority municipal alloy requisition for ${chosen.name} (${chosen.formula}).`,
        requirements: extraReq,
        compoundRequirements: [{ compoundId: chosen.id, amount: qty }],
        cashReward,
        reputationReward,
      };
    }
  }

  const picked: string[] = [];
  const targetCount = pool.length >= 3 && Math.random() > 0.2 ? 2 : 1;
  // Slightly bias late-game contracts toward higher-tier discovered elements so payouts stay relevant
  const candidates = [...pool].sort((a, b) => {
    const tierDiff =
      (ELEMENT_BY_SYMBOL[b]?.tier ?? 1) - (ELEMENT_BY_SYMBOL[a]?.tier ?? 1);
    return Math.random() < 0.45 ? tierDiff : Math.random() - 0.5;
  });

  for (const sym of candidates) {
    if (picked.length >= targetCount) break;
    if (!picked.includes(sym)) picked.push(sym);
  }
  if (picked.length === 0) picked.push('Cu');

  const requirements = picked.map((sym) => {
    const el = ELEMENT_BY_SYMBOL[sym];
    const baseQty =
      el.tier === 1 ? 8 : el.tier === 2 ? 5 : el.tier === 3 ? 4 : el.tier === 4 ? 3 : 2;
    const scale = Math.max(1, Math.floor(1 + state.discovered.length / 40));
    const amount = Math.max(
      1,
      Math.round(baseQty * scale * (0.8 + Math.random() * 0.55))
    );
    return { symbol: sym, amount };
  });

  const baseSum = requirements.reduce(
    (sum, r) => sum + ELEMENT_BY_SYMBOL[r.symbol].baseValue * r.amount,
    0
  );
  const maxTier = Math.max(...requirements.map((r) => ELEMENT_BY_SYMBOL[r.symbol].tier));
  // Stronger payout scaling in Sectors 3-5 so contracts remain a rewarding primary cash source
  const tierMultiplier =
    maxTier <= 1
      ? 1.7
      : maxTier === 2
      ? 2.1
      : maxTier === 3
      ? 2.7
      : maxTier === 4
      ? 3.4
      : 4.2;
  const progressMult = 1 + (state.discovered.length / 118) * 0.85;
  const cashReward = Math.max(
    45,
    Math.round(baseSum * (tierMultiplier + Math.random() * 0.35) * progressMult * repBonus)
  );
  const reputationReward = 10 + maxTier * 8;

  return {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: tpl.title,
    flavor: tpl.flavor,
    requirements,
    cashReward,
    reputationReward,
  };
}

export const DEFAULT_NEW_RIG_AUTO_SELL = true;
export const DEFAULT_NEW_RIG_AUTO_SELL_THRESHOLD = 100;

export function generateRunId(): string {
  return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createInitialState(now = Date.now()): GameState {
  const starterCuRig: OwnedRig = {
    id: 'rig_surface_quarry_1',
    siteId: 'surface_quarry',
    rigNumber: 1,
    level: 1,
    targetSymbol: 'Cu',
    progressSec: 0,
    autoSell: DEFAULT_NEW_RIG_AUTO_SELL,
    autoSellThreshold: DEFAULT_NEW_RIG_AUTO_SELL_THRESHOLD,
    moduleId: null,
    modules: [null],
    lastYield: null,
  };

  const starterFeRig: OwnedRig = {
    id: 'rig_surface_quarry_2',
    siteId: 'surface_quarry',
    rigNumber: 2,
    level: 1,
    targetSymbol: 'Fe',
    progressSec: 0,
    autoSell: DEFAULT_NEW_RIG_AUTO_SELL,
    autoSellThreshold: DEFAULT_NEW_RIG_AUTO_SELL_THRESHOLD,
    moduleId: null,
    modules: [null],
    lastYield: null,
  };

  const base: GameState = {
    version: SAVE_VERSION,
    runId: generateRunId(),
    cash: 50,
    inventory: {},
    compounds: {},
    landmarks: [],
    megaProjects: {},
    period8Inventory: {},
    period8Discovered: [],
    trophies: [],
    discovered: [],
    completionCelebrated: false,
    rigs: [starterCuRig, starterFeRig],
    upgrades: {
      generators: 0,
      geothermal_plants: 0,
      fission_reactors: 0,
      fusion_reactors: 0,
      transmission: 0,
      drills: 0,
      cryo: 0,
      liquid_helium_chiller: 0,
      magnetic_heat_sink: 0,
      spectrometer: 0,
    },
    market: createInitialMarket(),
    marketNextTickAt: now + MARKET_TICK_MS,
    elementHistory: {},
    contracts: [],
    acceleratorHeat: 0,
    acceleratorOverheated: false,
    soundEnabled: true,
    scanlinesEnabled: false,
    stats: {
      totalCashEarned: 0,
      totalElementsSold: 0,
      totalHarvests: 0,
      contractsCompleted: 0,
      compoundsCrafted: 0,
      compoundsCraftedById: {},
      peakAutoSellCashPerMin: 0,
      peakAutoSellingRigs: 0,
      playTimeSec: 0,
      reputation: 0,
      lastOfflineSummary: null,
    },
    lastTickAt: now,
  };

  // Starter contracts strictly use the 4 Surface Quarry elements (C, O, Fe, Cu)
  base.contracts = [
    {
      id: 'starter_1',
      title: 'Town Lamp Brackets',
      flavor: 'Forging iron brackets and copper clips for Main Street.',
      requirements: [
        { symbol: 'Fe', amount: 4 },
        { symbol: 'Cu', amount: 4 },
      ],
      cashReward: 95,
      reputationReward: 12,
    },
    {
      id: 'starter_2',
      title: 'Foundry Coke & Blast',
      flavor: 'Pure carbon and oxygen canisters for the municipal smelter.',
      requirements: [
        { symbol: 'C', amount: 5 },
        { symbol: 'O', amount: 5 },
      ],
      cashReward: 85,
      reputationReward: 12,
    },
    {
      id: 'starter_3',
      title: 'Telegraph Copper Coil',
      flavor: 'Copper windings and iron anchors for the valley dispatch.',
      requirements: [
        { symbol: 'Cu', amount: 5 },
        { symbol: 'C', amount: 4 },
      ],
      cashReward: 105,
      reputationReward: 14,
    },
  ];

  base.elementHistory = recordElementHistorySnapshot(base, now, false);

  return base;
}

export const FIRST_DISCOVERY_BONUS = 100;
export const DISCOVERY_BONUS_GROWTH = 1.125; // +1/8th (+12.5%) per newly discovered element
export const MAX_DISCOVERY_BONUS = 10_000;

/**
 * Compounding first-discovery cash bonus (+1/8th / +12.5% per new element, capped at $10,000):
 * 1st new element = $100, 2nd = $113, 3rd = $127, 4th = $142, ..., capped at $10,000.
 */
export function getDiscoveryBonus(discoveredCountBefore: number): number {
  const uncapped = Math.round(
    FIRST_DISCOVERY_BONUS *
      Math.pow(DISCOVERY_BONUS_GROWTH, Math.max(0, Math.floor(discoveredCountBefore)))
  );
  return Math.min(MAX_DISCOVERY_BONUS, uncapped);
}

/**
 * Deterministic targeted mining: a rig ONLY mines its selected compatible element!
 * Leveling up a rig strictly makes it cycle faster (never unlocks elements).
 */
function rollRigHarvest(
  state: GameState,
  rig: OwnedRig,
  discoveredSet: Set<string>
): { symbol: string; amount: number; isNew: boolean; discoveryBonus: number } {
  const compatible = getCompatibleElements(rig.siteId);
  const targetEl =
    compatible.find((e) => e.symbol === rig.targetSymbol) ??
    compatible[0] ??
    ELEMENT_BY_SYMBOL[SITE_BY_ID[rig.siteId].defaultTarget];

  let amount = 1;
  if (Math.random() < state.upgrades.drills * 0.2) amount += 1;
  const sector = SITE_BY_ID[rig.siteId]?.sector;
  if ((sector === 'air' || sector === 'accelerator') && Math.random() < state.upgrades.cryo * 0.2) {
    amount += 1;
  }
  if (Math.random() < state.upgrades.spectrometer * 0.2) {
    amount *= 2;
  }

  const isNew = !discoveredSet.has(targetEl.symbol);
  let discoveryBonus = 0;
  if (isNew) {
    discoveryBonus = getDiscoveryBonus(discoveredSet.size);
    discoveredSet.add(targetEl.symbol);
  }

  return { symbol: targetEl.symbol, amount, isNew, discoveryBonus };
}

export function getRigAutoSellThreshold(rig: OwnedRig): number {
  return Math.max(0, Math.min(999_999, Math.floor(Number(rig.autoSellThreshold) || 0)));
}

/**
 * Splits a rig harvest between stockpile storage and instant auto-sell based on the rig's target threshold.
 * - autoSell OFF: stores 100%.
 * - autoSell ON & threshold 0: sells 100% immediately.
 * - autoSell ON & threshold > 0: accumulates until inventory[symbol] reaches threshold, then sells any surplus.
 *   If stockpile later drops below threshold (e.g. from upgrades/contracts), automatically accumulates again.
 */
function splitRigHarvestForAutoSell(
  state: GameState,
  rig: OwnedRig,
  symbol: string,
  amount: number,
  currentStock: number,
  unitPriceOverride?: number
): { toStore: number; toSell: number; cashEarned: number } {
  if (!rig.autoSell) {
    return { toStore: amount, toSell: 0, cashEarned: 0 };
  }
  const threshold = getRigAutoSellThreshold(rig);
  const needed = Math.max(0, threshold - currentStock);
  const toStore = Math.min(amount, needed);
  const toSell = amount - toStore;
  const price = unitPriceOverride ?? getElementMarketPrice(state, symbol);
  const moduleMult = getRigModulesAutoSellMultiplier(getRigActiveModules(rig));
  const cashEarned = toSell > 0 ? Math.max(1, Math.round(price * toSell * moduleMult)) : 0;
  return { toStore, toSell, cashEarned };
}

export interface StepResult {
  nextState: GameState;
  newDiscoveries: string[];
  discoveryBonusEarned: number;
  autoSoldCash: number;
  harvestedRigIds: string[];
}

export function stepGame(state: GameState, deltaSec: number, now = Date.now()): StepResult {
  const nextInv: Record<string, number> = { ...state.inventory };
  const discoveredSet = new Set<string>(state.discovered);
  const newDiscoveries: string[] = [];
  const harvestedRigIds: string[] = [];
  let discoveryBonusEarned = 0;
  let autoSoldCash = 0;
  let autoSoldItems = 0;

  let accelHeat = state.acceleratorHeat;
  let accelOverheated = state.acceleratorOverheated;
  let harvestsAdded = 0;

  const accelRigs = state.rigs.filter((r) => isAcceleratorSite(r.siteId));
  if (accelRigs.length > 0) {
    const heatCool = getAcceleratorCoolingPerSec(state);
    if (accelOverheated) {
      // Emergency thermal shutdown cools passively at a capped rate (~7-15s) unless actively vented
      const passiveRecoveryRate = 3.5 + Math.min(8, heatCool * 0.12);
      accelHeat = Math.max(0, accelHeat - deltaSec * passiveRecoveryRate);
      if (accelHeat <= 20) accelOverheated = false;
    } else {
      const heatGen = getAcceleratorHeatGenPerSec(state);
      accelHeat = Math.min(100, Math.max(0, accelHeat + (heatGen - heatCool) * deltaSec));
      if (accelHeat >= 100) accelOverheated = true;
    }
  }

  const nextRigs: OwnedRig[] = state.rigs.map((rig) => {
    if (isAcceleratorSite(rig.siteId) && accelOverheated) {
      return rig;
    }

    const cycleSec = getRigCycleSec(state, rig);
    let progress = rig.progressSec + deltaSec;
    let lastYield = rig.lastYield;

    if (progress >= cycleSec) {
      const completions = Math.min(5, Math.floor(progress / cycleSec));
      progress -= completions * cycleSec;
      let totalAmt = 0;
      let totalStored = 0;
      let totalSold = 0;
      let anyNew = false;
      let rigDiscoveryBonus = 0;
      let rigSoldCash = 0;
      let minedSym = rig.targetSymbol;

      for (let c = 0; c < completions; c++) {
        const res = rollRigHarvest(state, rig, discoveredSet);
        minedSym = res.symbol;
        totalAmt += res.amount;
        const split = splitRigHarvestForAutoSell(
          state,
          rig,
          res.symbol,
          res.amount,
          nextInv[res.symbol] ?? 0
        );
        if (split.toStore > 0) {
          nextInv[res.symbol] = (nextInv[res.symbol] ?? 0) + split.toStore;
          totalStored += split.toStore;
        }
        if (split.toSell > 0) {
          totalSold += split.toSell;
          rigSoldCash += split.cashEarned;
          autoSoldCash += split.cashEarned;
          autoSoldItems += split.toSell;
        }
        if (res.isNew) {
          anyNew = true;
          rigDiscoveryBonus += res.discoveryBonus;
          discoveryBonusEarned += res.discoveryBonus;
          newDiscoveries.push(res.symbol);
        }
        harvestsAdded += 1;
      }

      lastYield = {
        symbol: minedSym,
        amount: totalAmt,
        isNew: anyNew,
        discoveryBonus: rigDiscoveryBonus > 0 ? rigDiscoveryBonus : undefined,
        storedAmount: totalStored > 0 ? totalStored : undefined,
        soldAmount: totalSold > 0 ? totalSold : undefined,
        soldFor: rigSoldCash > 0 ? rigSoldCash : undefined,
      };
      harvestedRigIds.push(rig.id);
    }

    return {
      ...rig,
      progressSec: progress,
      lastYield,
    };
  });

  let nextMarket = state.market;
  let nextMarketTickAt = state.marketNextTickAt;
  let marketTicked = false;
  if (now >= state.marketNextTickAt) {
    nextMarket = tickMarket(state.market, getMarketMaxMultiplier(state));
    nextMarketTickAt = now + MARKET_TICK_MS;
    marketTicked = true;
  }

  const totalCashGain = discoveryBonusEarned + autoSoldCash;

  const provisionalState: GameState = {
    ...state,
    cash: state.cash + totalCashGain,
    inventory: nextInv,
    discovered: Array.from(discoveredSet),
    rigs: nextRigs,
    market: nextMarket,
    marketNextTickAt: nextMarketTickAt,
    acceleratorHeat: accelHeat,
    acceleratorOverheated: accelOverheated,
    stats: {
      ...state.stats,
      totalCashEarned: state.stats.totalCashEarned + totalCashGain,
      totalElementsSold: state.stats.totalElementsSold + autoSoldItems,
      totalHarvests: state.stats.totalHarvests + harvestsAdded,
      playTimeSec: state.stats.playTimeSec + deltaSec,
    },
    lastTickAt: now,
  };

  const nextHistory = recordElementHistorySnapshot(provisionalState, now, !marketTicked);
  const nextState: GameState =
    nextHistory === provisionalState.elementHistory
      ? provisionalState
      : { ...provisionalState, elementHistory: nextHistory };

  return { nextState, newDiscoveries, discoveryBonusEarned, autoSoldCash, harvestedRigIds };
}

/**
 * Manually vents the Cyclotron core (-35% heat, free) either to clear an overheat
 * or to keep Accelerators riding inside the 50%-85% thermal sweet spot.
 */
export function ventAcceleratorCore(state: GameState): GameState | null {
  if (!state.rigs.some((r) => isAcceleratorSite(r.siteId))) return null;
  if (state.acceleratorHeat <= 0 && !state.acceleratorOverheated) return null;
  const cooled = Math.max(0, state.acceleratorHeat - 35);
  return {
    ...state,
    acceleratorHeat: cooled,
    acceleratorOverheated: state.acceleratorOverheated ? cooled > 20 : false,
  };
}

export function getRigBoostCost(state: GameState, rig: OwnedRig): number {
  if (isAcceleratorSite(rig.siteId) && state.acceleratorOverheated) return 0;
  const targetEl = ELEMENT_BY_SYMBOL[rig.targetSymbol];
  const baseVal = targetEl?.baseValue ?? 4;
  return Math.max(2, Math.round(baseVal * 0.45 * (1 + (rig.level - 1) * 0.2)));
}

export interface BoostResult extends StepResult {
  insufficientCash?: boolean;
  costPaid: number;
}

export function boostRig(state: GameState, rigId: string): BoostResult {
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) {
    return {
      nextState: state,
      newDiscoveries: [],
      discoveryBonusEarned: 0,
      autoSoldCash: 0,
      harvestedRigIds: [],
      costPaid: 0,
    };
  }

  if (isAcceleratorSite(rig.siteId) && state.acceleratorOverheated) {
    const cooled = Math.max(0, state.acceleratorHeat - 35);
    return {
      nextState: {
        ...state,
        acceleratorHeat: cooled,
        acceleratorOverheated: cooled > 20,
      },
      newDiscoveries: [],
      discoveryBonusEarned: 0,
      autoSoldCash: 0,
      harvestedRigIds: [],
      costPaid: 0,
    };
  }

  const boostCost = getRigBoostCost(state, rig);
  if (state.cash < boostCost) {
    return {
      nextState: state,
      newDiscoveries: [],
      discoveryBonusEarned: 0,
      autoSoldCash: 0,
      harvestedRigIds: [],
      insufficientCash: true,
      costPaid: 0,
    };
  }

  const cycleSec = getRigCycleSec(state, rig);
  const boostAmount = Math.max(1.5, cycleSec * 0.12);
  const nextInv = { ...state.inventory };
  const discoveredSet = new Set<string>(state.discovered);
  const newDiscoveries: string[] = [];
  const harvestedRigIds: string[] = [];
  let discoveryBonusEarned = 0;
  let autoSoldCash = 0;
  let autoSoldItems = 0;

  let progress = rig.progressSec + boostAmount;
  let lastYield = rig.lastYield;
  let harvestsAdded = 0;

  if (progress >= cycleSec) {
    progress -= cycleSec;
    const res = rollRigHarvest(state, rig, discoveredSet);
    const split = splitRigHarvestForAutoSell(
      state,
      rig,
      res.symbol,
      res.amount,
      nextInv[res.symbol] ?? 0
    );
    if (split.toStore > 0) {
      nextInv[res.symbol] = (nextInv[res.symbol] ?? 0) + split.toStore;
    }
    if (split.toSell > 0) {
      autoSoldCash = split.cashEarned;
      autoSoldItems = split.toSell;
    }
    if (res.isNew) {
      newDiscoveries.push(res.symbol);
      discoveryBonusEarned += res.discoveryBonus;
    }
    lastYield = {
      symbol: res.symbol,
      amount: res.amount,
      isNew: res.isNew,
      discoveryBonus: res.discoveryBonus > 0 ? res.discoveryBonus : undefined,
      storedAmount: split.toStore > 0 ? split.toStore : undefined,
      soldAmount: split.toSell > 0 ? split.toSell : undefined,
      soldFor: autoSoldCash > 0 ? autoSoldCash : undefined,
    };
    harvestsAdded = 1;
    harvestedRigIds.push(rig.id);
  }

  const nextRigs = state.rigs.map((r) =>
    r.id === rigId ? { ...r, progressSec: progress, lastYield } : r
  );

  const totalCashGain = discoveryBonusEarned + autoSoldCash;

  return {
    nextState: {
      ...state,
      cash: Math.max(0, state.cash - boostCost) + totalCashGain,
      inventory: nextInv,
      discovered: Array.from(discoveredSet),
      rigs: nextRigs,
      stats: {
        ...state.stats,
        totalCashEarned: state.stats.totalCashEarned + totalCashGain,
        totalElementsSold: state.stats.totalElementsSold + autoSoldItems,
        totalHarvests: state.stats.totalHarvests + harvestsAdded,
      },
    },
    newDiscoveries,
    discoveryBonusEarned,
    autoSoldCash,
    harvestedRigIds,
    costPaid: boostCost,
  };
}

/**
 * Selling a rig refunds 50% of just the cash requirement for that rig copy
 * (element costs are non-refundable; equipped Foundry modules return to Foundry stock).
 */
export function getRigSellRefund(state: GameState, rig: OwnedRig): number {
  const existingCount = getRigsBySite(state, rig.siteId).length;
  const buyCost = getEffectiveBuyRigCost(state, rig.siteId, Math.max(0, existingCount - 1));
  const cashReq = buyCost.cash ?? 0;
  return Math.max(1, Math.floor(cashReq * 0.5));
}

export function sellRig(
  state: GameState,
  rigId: string
): {
  nextState: GameState;
  soldRig: OwnedRig;
  refundCash: number;
  returnedModules: CompoundId[];
} | null {
  if (state.rigs.length <= 1) return null;
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) return null;

  const refundCash = getRigSellRefund(state, rig);
  const returnedModules = getRigActiveModules(rig);

  const nextCompounds: Partial<Record<CompoundId, number>> = { ...(state.compounds ?? {}) };
  for (const modId of returnedModules) {
    nextCompounds[modId] = (nextCompounds[modId] ?? 0) + 1;
  }

  const nextRigs = state.rigs.filter((r) => r.id !== rigId);
  const stillHasAccel = nextRigs.some((r) => isAcceleratorSite(r.siteId));

  return {
    nextState: {
      ...state,
      cash: state.cash + refundCash,
      rigs: nextRigs,
      compounds: nextCompounds,
      acceleratorHeat: stillHasAccel ? state.acceleratorHeat : 0,
      acceleratorOverheated: stillHasAccel ? state.acceleratorOverheated : false,
      stats: {
        ...state.stats,
        totalCashEarned: state.stats.totalCashEarned + refundCash,
      },
    },
    soldRig: rig,
    refundCash,
    returnedModules,
  };
}

export function toggleRigAutoSell(state: GameState, rigId: string): GameState | null {
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) return null;

  return {
    ...state,
    rigs: state.rigs.map((r) =>
      r.id === rigId ? { ...r, autoSell: !r.autoSell } : r
    ),
  };
}

export function setRigAutoSellThreshold(
  state: GameState,
  rigId: string,
  threshold: number
): GameState | null {
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) return null;
  const clean = Math.max(0, Math.min(999_999, Math.floor(Number.isFinite(threshold) ? threshold : 0)));
  if (getRigAutoSellThreshold(rig) === clean) return state;

  return {
    ...state,
    rigs: state.rigs.map((r) =>
      r.id === rigId ? { ...r, autoSellThreshold: clean } : r
    ),
  };
}

export function buyNewRig(
  state: GameState,
  siteId: SiteId,
  initialTargetSymbol?: string
): { nextState: GameState; newRig: OwnedRig } | null {
  const def = SITE_BY_ID[siteId];
  const existingOfSite = getRigsBySite(state, siteId);
  if (existingOfSite.length >= def.maxRigs) return null;

  const cost = getEffectiveBuyRigCost(state, siteId, existingOfSite.length);
  if (!canAffordCost(state, cost)) return null;

  const compatible = getCompatibleElements(siteId);
  const chosenTarget =
    initialTargetSymbol && compatible.some((e) => e.symbol === initialTargetSymbol)
      ? initialTargetSymbol
      : compatible[0]?.symbol ?? def.defaultTarget;

  const nextNum =
    existingOfSite.reduce((max, r) => Math.max(max, r.rigNumber), 0) + 1;

  const newRig: OwnedRig = {
    id: `rig_${siteId}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    siteId,
    rigNumber: nextNum,
    level: 1,
    targetSymbol: chosenTarget,
    progressSec: 0,
    autoSell: DEFAULT_NEW_RIG_AUTO_SELL,
    autoSellThreshold: DEFAULT_NEW_RIG_AUTO_SELL_THRESHOLD,
    moduleId: null,
    modules: [null],
    lastYield: null,
  };

  const paid = deductCost(state, cost);
  return {
    nextState: {
      ...paid,
      rigs: [...paid.rigs, newRig],
    },
    newRig,
  };
}

export function levelUpRig(state: GameState, rigId: string): GameState | null {
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) return null;
  const def = SITE_BY_ID[rig.siteId];
  if (rig.level >= def.maxLevel) return null;

  const nextLevel = rig.level + 1;
  const cost = getEffectiveRigLevelUpCost(state, rig.siteId, nextLevel);
  if (!canAffordCost(state, cost)) return null;

  const paid = deductCost(state, cost);
  return {
    ...paid,
    rigs: paid.rigs.map((r) => {
      if (r.id !== rigId) return r;
      const upgraded = { ...r, level: nextLevel };
      const resizedModules = getRigModules(upgraded);
      return {
        ...upgraded,
        modules: resizedModules,
        moduleId: resizedModules[0] ?? null,
      };
    }),
  };
}

export function craftCompound(
  state: GameState,
  compoundId: CompoundId,
  qtyRequested = 1
): { nextState: GameState; crafted: number } | null {
  const maxCraft = getMaxCraftableCompound(state, compoundId);
  const crafted = Math.min(maxCraft, Math.max(0, Math.floor(qtyRequested)));
  if (crafted <= 0) return null;

  const cost = getCompoundCraftCost(compoundId, crafted);
  if (!canAffordCost(state, cost)) return null;

  const paid = deductCost(state, cost);
  const nextCompounds: Partial<Record<CompoundId, number>> = {
    ...(paid.compounds ?? {}),
    [compoundId]: (paid.compounds?.[compoundId] ?? 0) + crafted,
  };

  return {
    nextState: {
      ...paid,
      compounds: nextCompounds,
      stats: {
        ...paid.stats,
        compoundsCrafted: (paid.stats.compoundsCrafted ?? 0) + crafted,
        compoundsCraftedById: {
          ...(paid.stats.compoundsCraftedById ?? {}),
          [compoundId]: (paid.stats.compoundsCraftedById?.[compoundId] ?? 0) + crafted,
        },
      },
    },
    crafted,
  };
}

export function sellCompound(
  state: GameState,
  compoundId: CompoundId,
  qtyRequested = 1
): { nextState: GameState; sold: number; earned: number } | null {
  const owned = state.compounds?.[compoundId] ?? 0;
  const sold = Math.min(owned, Math.max(0, Math.floor(qtyRequested)));
  if (sold <= 0) return null;

  const unitPrice = getCompoundSellPrice(state, compoundId);
  const earned = unitPrice * sold;
  return {
    nextState: {
      ...state,
      cash: state.cash + earned,
      compounds: {
        ...(state.compounds ?? {}),
        [compoundId]: owned - sold,
      },
      stats: {
        ...state.stats,
        totalCashEarned: state.stats.totalCashEarned + earned,
      },
    },
    sold,
    earned,
  };
}

export function equipRigModule(
  state: GameState,
  rigId: string,
  slotIndex: number,
  moduleId: CompoundId | null
): GameState | null {
  const rig = state.rigs.find((r) => r.id === rigId);
  if (!rig) return null;
  const slotCount = getRigModuleSlotCount(rig.level);
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= slotCount) return null;

  const slots = getRigModules(rig);
  const current = slots[slotIndex] ?? null;
  if (current === moduleId) return state;

  const nextCompounds: Partial<Record<CompoundId, number>> = { ...(state.compounds ?? {}) };

  if (moduleId !== null) {
    if (!COMPOUND_BY_ID[moduleId]) return null;
    const avail = nextCompounds[moduleId] ?? 0;
    if (avail < 1) return null;
    nextCompounds[moduleId] = avail - 1;
  }

  // Refund previously installed module back into compound stockpile so players can freely swap
  if (current !== null && COMPOUND_BY_ID[current]) {
    nextCompounds[current] = (nextCompounds[current] ?? 0) + 1;
  }

  const nextSlots = [...slots];
  nextSlots[slotIndex] = moduleId;

  return {
    ...state,
    compounds: nextCompounds,
    rigs: state.rigs.map((r) =>
      r.id === rigId
        ? { ...r, modules: nextSlots, moduleId: nextSlots[0] ?? null }
        : r
    ),
  };
}

export function buildLandmark(
  state: GameState,
  landmarkId: LandmarkId
): { nextState: GameState; repEarned: number } | null {
  const def = LANDMARK_BY_ID[landmarkId];
  if (!def) return null;
  if (hasLandmark(state, landmarkId)) return null;
  if (!canAffordCost(state, def.cost)) return null;

  const paid = deductCost(state, def.cost);
  return {
    nextState: {
      ...paid,
      landmarks: [...(paid.landmarks ?? []), landmarkId],
      stats: {
        ...paid.stats,
        reputation: paid.stats.reputation + def.reputationReward,
      },
    },
    repEarned: def.reputationReward,
  };
}

export function buildMegaProjectStage(
  state: GameState,
  projectId: MegaProjectId
): { nextState: GameState; newStage: number; repEarned: number; stageName: string } | null {
  if (!isEndgameUnlocked(state)) return null;
  const def = MEGA_PROJECT_BY_ID[projectId];
  if (!def) return null;
  const currentStage = getMegaProjectStage(state, projectId);
  if (currentStage >= def.stages.length) return null;
  const nextStageDef = def.stages[currentStage];
  if (!nextStageDef || !canAffordCost(state, nextStageDef.cost)) return null;

  const paid = deductCost(state, nextStageDef.cost);
  const newStage = currentStage + 1;
  return {
    nextState: {
      ...paid,
      megaProjects: {
        ...(paid.megaProjects ?? {}),
        [projectId]: newStage,
      },
      stats: {
        ...paid.stats,
        reputation: paid.stats.reputation + nextStageDef.reputationReward,
      },
    },
    newStage,
    repEarned: nextStageDef.reputationReward,
    stageName: nextStageDef.name,
  };
}

export function canSynthesizePeriod8(
  state: GameState,
  symbol: Period8Symbol
): { ok: boolean; reason?: string } {
  if (!isEndgameUnlocked(state)) {
    return { ok: false, reason: 'Collect all 118 elements first' };
  }
  const def = PERIOD8_BY_SYMBOL[symbol];
  if (!def) return { ok: false, reason: 'Unknown Period 8 element' };
  if (state.acceleratorOverheated) {
    return { ok: false, reason: 'Cyclotron overheated — vent core first' };
  }
  if (!canAffordCost(state, def.cost)) {
    return { ok: false, reason: 'Gather required elements, compounds, cash & MW' };
  }
  if (def.period8Precursors) {
    for (const [preSym, req] of Object.entries(def.period8Precursors)) {
      if (req && (state.period8Inventory?.[preSym as Period8Symbol] ?? 0) < req) {
        return { ok: false, reason: `Requires ${req} ${preSym} synthesized first` };
      }
    }
  }
  return { ok: true };
}

export function synthesizePeriod8Element(
  state: GameState,
  symbol: Period8Symbol
): {
  nextState: GameState;
  isNew: boolean;
  repEarned: number;
  triggeredOverheat: boolean;
} | null {
  const check = canSynthesizePeriod8(state, symbol);
  if (!check.ok) return null;
  const def = PERIOD8_BY_SYMBOL[symbol];
  if (!def) return null;

  const paid = deductCost(state, def.cost);
  const nextP8Inv: Partial<Record<Period8Symbol, number>> = {
    ...(paid.period8Inventory ?? {}),
  };
  if (def.period8Precursors) {
    for (const [preSym, req] of Object.entries(def.period8Precursors)) {
      if (!req) continue;
      const key = preSym as Period8Symbol;
      nextP8Inv[key] = Math.max(0, (nextP8Inv[key] ?? 0) - req);
    }
  }
  nextP8Inv[symbol] = (nextP8Inv[symbol] ?? 0) + 1;

  const existingDisc = Array.isArray(paid.period8Discovered) ? paid.period8Discovered : [];
  const isNew = !existingDisc.includes(symbol);
  const nextDisc = isNew ? [...existingDisc, symbol] : existingDisc;
  const repEarned = isNew ? def.reputationReward : 50;

  const nextHeat = Math.min(100, Number((paid.acceleratorHeat + def.heatPulse).toFixed(1)));
  const triggeredOverheat = nextHeat >= 100;

  return {
    nextState: {
      ...paid,
      period8Inventory: nextP8Inv,
      period8Discovered: nextDisc,
      acceleratorHeat: nextHeat,
      acceleratorOverheated: paid.acceleratorOverheated || triggeredOverheat,
      stats: {
        ...paid.stats,
        reputation: paid.stats.reputation + repEarned,
      },
    },
    isNew,
    repEarned,
    triggeredOverheat,
  };
}

export function getTotalAutoSellCashPerMin(state: GameState): number {
  let total = 0;
  for (const rig of state.rigs) {
    total += getRigAutoSellProfitPerMin(state, rig);
  }
  return Math.round(total);
}

export function getActiveAutoSellingRigCount(state: GameState): number {
  let count = 0;
  for (const rig of state.rigs) {
    if (getRigAutoSellProfitPerMin(state, rig) > 0) {
      count += 1;
    }
  }
  return count;
}

export interface TrophyProgressInfo {
  id: TrophyId;
  unlocked: boolean;
  metNow: boolean;
  current: number;
  target: number;
  pct: number;
  statusText: string;
}

const ACCELERATOR_SITE_IDS: SiteId[] = [
  'isotope_breeder',
  'transuranic_ring',
  'fermium_collider',
  'transactinide_1',
  'transactinide_2',
  'superheavy_1',
  'superheavy_2',
];

export function getTrophyProgress(state: GameState, id: TrophyId): TrophyProgressInfo {
  const unlocked = Array.isArray(state.trophies) && state.trophies.includes(id);

  switch (id) {
    case 'periodic_laureate': {
      const cur = state.discovered.length;
      const target = TOTAL_ELEMENTS;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur}/${target} Elements`,
      };
    }
    case 'million_dollar_utility': {
      const live = getTotalAutoSellCashPerMin(state);
      const cur = Math.max(live, state.stats.peakAutoSellCashPerMin ?? 0);
      const target = 1_000_000;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `$${Math.round(cur / 1000).toLocaleString()}k / $1,000k/m`,
      };
    }
    case 'centimillionaire_utility': {
      const cur = Math.floor(state.stats.totalCashEarned ?? 0);
      const target = 100_000_000;
      const metNow = cur >= target;
      const curM = (cur / 1_000_000).toFixed(cur >= 10_000_000 ? 1 : 2);
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `$${curM}M / $100M Earned`,
      };
    }
    case 'self_driving_utility': {
      const live = getActiveAutoSellingRigCount(state);
      const cur = Math.max(live, state.stats.peakAutoSellingRigs ?? 0);
      const target = 100;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur}/${target} Auto-Selling Rigs`,
      };
    }
    case 'grid_titan_10gw': {
      const cur = getMaxPowerMW(state);
      const target = 10_000;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur.toLocaleString()} / 10,000 MW`,
      };
    }
    case 'total_infrastructure': {
      let maxedCount = 0;
      for (const u of UPGRADES) {
        if ((state.upgrades[u.id] ?? 0) >= u.maxLevel) {
          maxedCount += 1;
        }
      }
      const target = UPGRADES.length;
      const metNow = maxedCount >= target;
      return {
        id,
        unlocked,
        metNow,
        current: maxedCount,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((maxedCount / target) * 100)),
        statusText: `${maxedCount}/${target} Utilities Maxed`,
      };
    }
    case 'thermal_equilibrium': {
      const ownedAccelSet = new Set(
        state.rigs.filter((r) => isAcceleratorSite(r.siteId)).map((r) => r.siteId)
      );
      const ownedCount = ACCELERATOR_SITE_IDS.filter((sid) => ownedAccelSet.has(sid)).length;
      const heatGen = getAcceleratorHeatGenPerSec(state);
      const heatCool = getAcceleratorCoolingPerSec(state);
      const coolReady = ownedCount >= 7 && !state.acceleratorOverheated && heatCool >= heatGen && heatGen > 0;
      const pct = unlocked
        ? 100
        : ownedCount < 7
        ? Math.round((ownedCount / 7) * 75)
        : coolReady
        ? 100
        : Math.min(99, 75 + Math.round((heatCool / Math.max(1, heatGen)) * 24));
      return {
        id,
        unlocked,
        metNow: coolReady,
        current: ownedCount,
        target: 7,
        pct,
        statusText:
          ownedCount < 7
            ? `${ownedCount}/7 Collider Types`
            : `Cool ${heatCool.toFixed(1)}/s vs Heat ${heatGen.toFixed(1)}/s`,
      };
    }
    case 'all_green_fleet': {
      const total = state.rigs.length;
      const maxed = state.rigs.filter(
        (r) => r.level >= (SITE_BY_ID[r.siteId]?.maxLevel ?? 5)
      ).length;
      const target = Math.max(30, total);
      const metNow = total >= 30 && maxed === total;
      return {
        id,
        unlocked,
        metNow,
        current: maxed,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((maxed / target) * 100)),
        statusText: `${maxed}/${target} Rigs Lv.5`,
      };
    }
    case 'full_foundry_rigging': {
      let equipped = 0;
      let totalSlots = 0;
      for (const r of state.rigs) {
        equipped += getRigActiveModules(r).length;
        totalSlots += getRigModuleSlotCount(r.level);
      }
      const target = Math.max(30, totalSlots);
      const metNow = totalSlots >= 30 && equipped >= totalSlots;
      return {
        id,
        unlocked,
        metNow,
        current: equipped,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((equipped / target) * 100)),
        statusText: `${equipped}/${target} Slots Filled`,
      };
    }
    case 'master_metallurgist': {
      const equippedByComp: Partial<Record<CompoundId, number>> = {};
      for (const r of state.rigs) {
        for (const m of getRigActiveModules(r)) {
          equippedByComp[m] = (equippedByComp[m] ?? 0) + 1;
        }
      }
      let qualified = 0;
      for (const c of COMPOUNDS) {
        const effCount = Math.max(
          state.stats.compoundsCraftedById?.[c.id] ?? 0,
          (state.compounds?.[c.id] ?? 0) + (equippedByComp[c.id] ?? 0)
        );
        if (effCount >= 10) qualified += 1;
      }
      const target = COMPOUNDS.length;
      const metNow = qualified >= target;
      return {
        id,
        unlocked,
        metNow,
        current: qualified,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((qualified / target) * 100)),
        statusText: `${qualified}/${target} Compounds ≥ 10`,
      };
    }
    case 'grand_capital': {
      const cur = state.landmarks?.length ?? 0;
      const target = 8;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur}/${target} Landmarks`,
      };
    }
    case 'worlds_fair_patron': {
      const cur = getTotalMegaProjectStages(state);
      const target = MEGA_PROJECTS.reduce((s, p) => s + p.stages.length, 0);
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur}/${target} Mega Stages`,
      };
    }
    case 'island_of_stability': {
      const cur = getPeriod8DiscoveredCount(state);
      const target = PERIOD8_ELEMENTS.length;
      const metNow = cur >= target;
      return {
        id,
        unlocked,
        metNow,
        current: cur,
        target,
        pct: unlocked ? 100 : Math.min(100, Math.round((cur / target) * 100)),
        statusText: `${cur}/${target} Period 8`,
      };
    }
  }
}

export function evaluateTrophies(
  state: GameState
): { nextState: GameState; newlyUnlocked: TrophyId[] } {
  const liveAutoSell = getTotalAutoSellCashPerMin(state);
  const prevPeak = state.stats.peakAutoSellCashPerMin ?? 0;
  const nextPeak = Math.max(prevPeak, liveAutoSell);

  const liveAutoSellingRigs = getActiveAutoSellingRigCount(state);
  const prevPeakRigs = state.stats.peakAutoSellingRigs ?? 0;
  const nextPeakRigs = Math.max(prevPeakRigs, liveAutoSellingRigs);

  const peaksChanged = nextPeak > prevPeak || nextPeakRigs > prevPeakRigs;

  const existing = Array.isArray(state.trophies) ? state.trophies : [];
  const existingSet = new Set<TrophyId>(existing);
  const newlyUnlocked: TrophyId[] = [];
  let bonusRep = 0;

  // Evaluate with updated peaks
  const probeState = peaksChanged
    ? {
        ...state,
        stats: {
          ...state.stats,
          peakAutoSellCashPerMin: nextPeak,
          peakAutoSellingRigs: nextPeakRigs,
        },
      }
    : state;

  for (const t of TROPHIES) {
    if (existingSet.has(t.id)) continue;
    const prog = getTrophyProgress(probeState, t.id);
    if (prog.metNow) {
      newlyUnlocked.push(t.id);
      existingSet.add(t.id);
      bonusRep += TROPHY_BY_ID[t.id]?.reputationReward ?? 0;
    }
  }

  if (newlyUnlocked.length === 0 && !peaksChanged) {
    return { nextState: state, newlyUnlocked: [] };
  }

  return {
    nextState: {
      ...probeState,
      trophies: newlyUnlocked.length > 0 ? [...existing, ...newlyUnlocked] : existing,
      stats: {
        ...probeState.stats,
        peakAutoSellCashPerMin: nextPeak,
        peakAutoSellingRigs: nextPeakRigs,
        reputation: probeState.stats.reputation + bonusRep,
      },
    },
    newlyUnlocked,
  };
}

export function markCompletionCelebrated(state: GameState): GameState {
  if (state.completionCelebrated) return state;
  return {
    ...state,
    completionCelebrated: true,
  };
}

export function purchaseUpgrade(state: GameState, upgradeId: UpgradeId): GameState | null {
  const def = UPGRADE_BY_ID[upgradeId];
  const currentLevel = state.upgrades[upgradeId];
  if (currentLevel >= def.maxLevel) return null;
  const nextLevel = currentLevel + 1;
  const cost = def.getCost(nextLevel);
  if (!canAffordCost(state, cost)) return null;

  const paid = deductCost(state, cost);
  return {
    ...paid,
    upgrades: {
      ...paid.upgrades,
      [upgradeId]: nextLevel,
    },
  };
}

export function sellElement(
  state: GameState,
  symbol: string,
  amountRequested: number
): { nextState: GameState; sold: number; earned: number } | null {
  const owned = state.inventory[symbol] ?? 0;
  const sold = Math.min(owned, Math.max(0, Math.floor(amountRequested)));
  if (sold <= 0) return null;

  const unitPrice = getElementMarketPrice(state, symbol);
  const earned = unitPrice * sold;
  return {
    nextState: {
      ...state,
      cash: state.cash + earned,
      inventory: {
        ...state.inventory,
        [symbol]: owned - sold,
      },
      stats: {
        ...state.stats,
        totalCashEarned: state.stats.totalCashEarned + earned,
        totalElementsSold: state.stats.totalElementsSold + sold,
      },
    },
    sold,
    earned,
  };
}

export function completeContract(
  state: GameState,
  contractId: string
): { nextState: GameState; cashEarned: number; repEarned: number } | null {
  const idx = state.contracts.findIndex((c) => c.id === contractId);
  if (idx === -1) return null;
  const contract = state.contracts[idx];

  if (!canCompleteContract(state, contract)) return null;

  const nextInv = { ...state.inventory };
  let totalDelivered = 0;
  for (const req of contract.requirements) {
    nextInv[req.symbol] = (nextInv[req.symbol] ?? 0) - req.amount;
    totalDelivered += req.amount;
  }

  const nextCompounds: Partial<Record<CompoundId, number>> = { ...(state.compounds ?? {}) };
  if (contract.compoundRequirements) {
    for (const creq of contract.compoundRequirements) {
      nextCompounds[creq.compoundId] = Math.max(
        0,
        (nextCompounds[creq.compoundId] ?? 0) - creq.amount
      );
      totalDelivered += creq.amount;
    }
  }

  const cashEarned = Math.round(contract.cashReward * getCashYieldMultiplier(state));
  const repEarned = contract.reputationReward;

  const intermediate: GameState = {
    ...state,
    cash: state.cash + cashEarned,
    inventory: nextInv,
    compounds: nextCompounds,
    stats: {
      ...state.stats,
      totalCashEarned: state.stats.totalCashEarned + cashEarned,
      totalElementsSold: state.stats.totalElementsSold + totalDelivered,
      contractsCompleted: state.stats.contractsCompleted + 1,
      reputation: state.stats.reputation + repEarned,
    },
  };

  const otherTitles = state.contracts
    .filter((c) => c.id !== contractId)
    .map((c) => c.title);
  const replacement = generateContract(intermediate, otherTitles);
  const nextContracts = [...state.contracts];
  nextContracts[idx] = replacement;

  return {
    nextState: {
      ...intermediate,
      contracts: nextContracts,
    },
    cashEarned,
    repEarned,
  };
}

export function mergeOfflineReports(a: OfflineReport, b: OfflineReport): OfflineReport {
  const elementsGained: Record<string, number> = { ...a.elementsGained };
  for (const [sym, qty] of Object.entries(b.elementsGained)) {
    elementsGained[sym] = (elementsGained[sym] ?? 0) + qty;
  }
  const autoSoldBySymbol: Record<string, { qty: number; cash: number }> = {};
  for (const [sym, info] of Object.entries(a.autoSoldBySymbol)) {
    autoSoldBySymbol[sym] = { ...info };
  }
  for (const [sym, info] of Object.entries(b.autoSoldBySymbol)) {
    const prev = autoSoldBySymbol[sym] ?? { qty: 0, cash: 0 };
    autoSoldBySymbol[sym] = { qty: prev.qty + info.qty, cash: prev.cash + info.cash };
  }
  const newDiscoveries = Array.from(new Set([...a.newDiscoveries, ...b.newDiscoveries]));
  const discoveryBonusEarned = a.discoveryBonusEarned + b.discoveryBonusEarned;
  const autoSoldCash = a.autoSoldCash + b.autoSoldCash;

  return {
    elapsedSec: a.elapsedSec + b.elapsedSec,
    capped: false,
    shouldShowSummary: a.shouldShowSummary || b.shouldShowSummary,
    elementsGained,
    autoSoldBySymbol,
    newDiscoveries,
    discoveryBonusEarned,
    autoSoldCash,
    autoSoldCount: a.autoSoldCount + b.autoSoldCount,
    totalCashEarned: discoveryBonusEarned + autoSoldCash,
    totalItems: a.totalItems + b.totalItems,
  };
}

/**
 * Catches up all inactive/background time at 100% equivalent active-play rate:
 * - Preserves each rig's partial progressSec into and out of the inactive window.
 * - Matches active-play accelerator overheat duty cycle when cryo cooling < heat generation.
 * - Matches active-play yields (exact RNG up to 1,000 cycles; exact analytical expectation above 1,000 cycles).
 * - Matches active-play auto-sell thresholds and average market prices across away ticks.
 * - Marks report.shouldShowSummary = true when inactive >= OFFLINE_SUMMARY_THRESHOLD_SEC (3 minutes).
 */
export function calculateOfflineProgress(
  state: GameState,
  now = Date.now()
): { nextState: GameState; report: OfflineReport | null } {
  const rawElapsedSec = Math.max(0, (now - state.lastTickAt) / 1000);
  if (rawElapsedSec <= 0) {
    return {
      nextState: { ...state, lastTickAt: now },
      report: null,
    };
  }

  const elapsedSecWhole = Math.floor(rawElapsedSec);
  const marketTicks = Math.min(24, Math.floor(rawElapsedSec / (MARKET_TICK_MS / 1000)));
  let nextMarket = state.market;
  const multSums: Record<string, number> = {};
  const maxMarketMult = getMarketMaxMultiplier(state);
  if (marketTicks > 0) {
    for (let t = 0; t < marketTicks; t++) {
      nextMarket = tickMarket(nextMarket, maxMarketMult);
      for (const el of ELEMENTS) {
        multSums[el.symbol] = (multSums[el.symbol] ?? 0) + (nextMarket[el.symbol]?.multiplier ?? 1);
      }
    }
  }

  const getAwayUnitPrice = (symbol: string): number => {
    if (marketTicks === 0) return getElementMarketPrice(state, symbol);
    const el = ELEMENT_BY_SYMBOL[symbol];
    if (!el) return 1;
    const avgMult = (multSums[symbol] ?? marketTicks) / marketTicks;
    return Math.max(1, Math.round(el.baseValue * avgMult * getCashYieldMultiplier(state)));
  };

  // Match active-play accelerator overheat duty cycle when cooling cannot keep up with heat generation
  const accelRigs = state.rigs.filter((r) => isAcceleratorSite(r.siteId));
  let accelDutyCycle = 1;
  if (accelRigs.length > 0) {
    const heatGen = getAcceleratorHeatGenPerSec(state);
    const heatCool = getAcceleratorCoolingPerSec(state);
    if (heatGen > heatCool) {
      const tHeat = 80 / (heatGen - heatCool);
      const tCool = 80 / (9 + heatCool);
      accelDutyCycle = tHeat / (tHeat + tCool);
    }
  }

  const nextInv: Record<string, number> = { ...state.inventory };
  const discoveredSet = new Set<string>(state.discovered);
  const elementsGained: Record<string, number> = {};
  const autoSoldBySymbol: Record<string, { qty: number; cash: number }> = {};
  const newDiscoveries: string[] = [];
  let discoveryBonusEarned = 0;
  let autoSoldCash = 0;
  let autoSoldCount = 0;
  let totalItems = 0;
  let totalHarvestsAdded = 0;

  const nextRigs: OwnedRig[] = state.rigs.map((rig) => {
    const effectiveSec = isAcceleratorSite(rig.siteId)
      ? rawElapsedSec * accelDutyCycle
      : rawElapsedSec;

    const cycleSec = getRigCycleSec(state, rig);
    const totalProgress = rig.progressSec + effectiveSec;
    const cycles = Math.floor(totalProgress / cycleSec);
    const remainderSec = totalProgress - cycles * cycleSec;

    if (cycles <= 0) {
      return {
        ...rig,
        progressSec: remainderSec,
      };
    }

    let rigTotalAmt = 0;
    let rigStored = 0;
    let rigSold = 0;
    let rigSoldCash = 0;
    let rigDiscoveryBonus = 0;
    let rigAnyNew = false;
    let minedSym = rig.targetSymbol;

    const applyBatch = (sym: string, qty: number, isNew: boolean, discBonus: number) => {
      minedSym = sym;
      rigTotalAmt += qty;
      totalItems += qty;

      const unitPrice = getAwayUnitPrice(sym);
      const split = splitRigHarvestForAutoSell(
        state,
        rig,
        sym,
        qty,
        nextInv[sym] ?? 0,
        unitPrice
      );

      if (split.toStore > 0) {
        nextInv[sym] = (nextInv[sym] ?? 0) + split.toStore;
        elementsGained[sym] = (elementsGained[sym] ?? 0) + split.toStore;
        rigStored += split.toStore;
      }
      if (split.toSell > 0) {
        autoSoldCash += split.cashEarned;
        autoSoldCount += split.toSell;
        rigSold += split.toSell;
        rigSoldCash += split.cashEarned;
        const prevSold = autoSoldBySymbol[sym] ?? { qty: 0, cash: 0 };
        autoSoldBySymbol[sym] = {
          qty: prevSold.qty + split.toSell,
          cash: prevSold.cash + split.cashEarned,
        };
      }
      if (isNew) {
        rigAnyNew = true;
        rigDiscoveryBonus += discBonus;
        discoveryBonusEarned += discBonus;
        newDiscoveries.push(sym);
      }
    };

    if (cycles <= 1000) {
      for (let c = 0; c < cycles; c++) {
        const res = rollRigHarvest(state, rig, discoveredSet);
        applyBatch(res.symbol, res.amount, res.isNew, res.discoveryBonus);
      }
    } else {
      // Exact 1st cycle roll (handles first discovery + bonus) + O(1) analytical expectation for remaining cycles
      const first = rollRigHarvest(state, rig, discoveredSet);
      applyBatch(first.symbol, first.amount, first.isNew, first.discoveryBonus);
      const avgYield = getExpectedYieldPerCycle(state, rig.siteId);
      const bulkQty = Math.max(1, Math.round((cycles - 1) * avgYield));
      applyBatch(first.symbol, bulkQty, false, 0);
    }

    totalHarvestsAdded += cycles;

    return {
      ...rig,
      progressSec: remainderSec,
      lastYield: {
        symbol: minedSym,
        amount: rigTotalAmt,
        isNew: rigAnyNew,
        discoveryBonus: rigDiscoveryBonus > 0 ? rigDiscoveryBonus : undefined,
        storedAmount: rigStored > 0 ? rigStored : undefined,
        soldAmount: rigSold > 0 ? rigSold : undefined,
        soldFor: rigSoldCash > 0 ? rigSoldCash : undefined,
      },
    };
  });

  const totalCashGain = discoveryBonusEarned + autoSoldCash;
  const shouldShowSummary =
    rawElapsedSec >= OFFLINE_SUMMARY_THRESHOLD_SEC && (totalItems > 0 || totalCashGain > 0);

  const provisionalNext: GameState = {
    ...state,
    cash: state.cash + totalCashGain,
    inventory: nextInv,
    discovered: Array.from(discoveredSet),
    rigs: nextRigs,
    market: nextMarket,
    marketNextTickAt: marketTicks > 0 ? now + MARKET_TICK_MS : state.marketNextTickAt,
    lastTickAt: now,
    stats: {
      ...state.stats,
      totalCashEarned: state.stats.totalCashEarned + totalCashGain,
      totalElementsSold: state.stats.totalElementsSold + autoSoldCount,
      totalHarvests: state.stats.totalHarvests + totalHarvestsAdded,
      lastOfflineSummary: shouldShowSummary
        ? {
            timestamp: now,
            elapsedSec: elapsedSecWhole,
            totalItems,
            cashEarned: totalCashGain,
          }
        : state.stats.lastOfflineSummary,
    },
  };

  const shouldAppendOfflinePoint = marketTicks > 0 || totalItems > 0;
  const nextState: GameState = {
    ...provisionalNext,
    elementHistory: recordElementHistorySnapshot(provisionalNext, now, !shouldAppendOfflinePoint),
  };

  if (totalItems === 0 && totalCashGain === 0) {
    return { nextState, report: null };
  }

  return {
    nextState,
    report: {
      elapsedSec: elapsedSecWhole,
      capped: false,
      shouldShowSummary,
      elementsGained,
      autoSoldBySymbol,
      newDiscoveries,
      discoveryBonusEarned,
      autoSoldCash,
      autoSoldCount,
      totalCashEarned: totalCashGain,
      totalItems,
    },
  };
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function resolveSiteId(rawSiteId: unknown): SiteId | null {
  if (typeof rawSiteId !== 'string') return null;
  if (rawSiteId in SITE_BY_ID) return rawSiteId as SiteId;
  if (rawSiteId in LEGACY_SITE_MAP) return LEGACY_SITE_MAP[rawSiteId];
  return null;
}

export function parseAndValidateSave(raw: string): GameState | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.cash !== 'number' || !parsed.upgrades) return null;

    const fresh = createInitialState(Date.now());
    let validRigs: OwnedRig[] = [];

    if (Array.isArray(parsed.rigs)) {
      const seenPerSite: Record<string, number> = {};
      for (const item of parsed.rigs) {
        if (!item || typeof item !== 'object') continue;
        const r = item as Partial<OwnedRig>;
        const resolved = resolveSiteId(r.siteId);
        if (!resolved) continue;
        const def = SITE_BY_ID[resolved];
        const count = (seenPerSite[resolved] ?? 0) + 1;
        if (count > def.maxRigs) continue;
        seenPerSite[resolved] = count;

        const level = Math.max(1, Math.min(def.maxLevel, Math.floor(Number(r.level) || 1)));
        const compatible = getCompatibleElements(resolved);
        const targetSymbol =
          typeof r.targetSymbol === 'string' &&
          compatible.some((e) => e.symbol === r.targetSymbol)
            ? r.targetSymbol
            : compatible[0]?.symbol ?? def.defaultTarget;

        const slotCount = getRigModuleSlotCount(level);
        const validModules: (CompoundId | null)[] = Array.from({ length: slotCount }, () => null);
        if (Array.isArray(r.modules)) {
          for (let i = 0; i < Math.min(slotCount, r.modules.length); i++) {
            const m = r.modules[i];
            if (typeof m === 'string' && m in COMPOUND_BY_ID) {
              validModules[i] = m as CompoundId;
            }
          }
        } else if (typeof r.moduleId === 'string' && r.moduleId in COMPOUND_BY_ID) {
          validModules[0] = r.moduleId as CompoundId;
        }

        validRigs.push({
          id: typeof r.id === 'string' ? r.id : `rig_${resolved}_${count}`,
          siteId: resolved,
          rigNumber: typeof r.rigNumber === 'number' && r.rigNumber >= 1 ? r.rigNumber : count,
          level,
          targetSymbol,
          progressSec: Math.max(0, Number(r.progressSec) || 0),
          autoSell: Boolean(r.autoSell),
          autoSellThreshold: Math.max(
            0,
            Math.min(999_999, Math.floor(Number(r.autoSellThreshold) || 0))
          ),
          moduleId: validModules[0] ?? null,
          modules: validModules,
          lastYield: null,
        });
      }
    } else if (parsed.sites && typeof parsed.sites === 'object') {
      // Migration from legacy v1 saves
      const oldSites = parsed.sites as Record<
        string,
        { unlocked?: boolean; level?: number; progressSec?: number }
      >;
      for (const [oldId, old] of Object.entries(oldSites)) {
        const resolved = resolveSiteId(oldId);
        if (!resolved || !old?.unlocked) continue;
        const def = SITE_BY_ID[resolved];
        const level = Math.max(1, Math.min(def.maxLevel, Math.floor(Number(old.level) || 1)));
        validRigs.push({
          id: `rig_${resolved}_1`,
          siteId: resolved,
          rigNumber: 1,
          level,
          targetSymbol: def.defaultTarget,
          progressSec: Math.max(0, Number(old.progressSec) || 0),
          autoSell: false,
          autoSellThreshold: 0,
          moduleId: null,
          modules: Array.from({ length: getRigModuleSlotCount(level) }, () => null),
          lastYield: null,
        });
      }
    }

    if (validRigs.length === 0) {
      validRigs = fresh.rigs;
    }

    const incomingUpgrades = parsed.upgrades as Partial<Record<UpgradeId, number>>;
    const mergedUpgrades: Record<UpgradeId, number> = { ...fresh.upgrades };
    for (const key of Object.keys(mergedUpgrades) as UpgradeId[]) {
      const val = incomingUpgrades[key];
      if (typeof val === 'number' && Number.isFinite(val)) {
        mergedUpgrades[key] = Math.max(0, Math.min(UPGRADE_BY_ID[key].maxLevel, Math.floor(val)));
      }
    }

    const validDiscovered = Array.isArray(parsed.discovered)
      ? parsed.discovered.filter((sym): sym is string => typeof sym === 'string' && Boolean(ELEMENT_BY_SYMBOL[sym]))
      : [];

    const validInventory: Record<string, number> = {};
    if (parsed.inventory && typeof parsed.inventory === 'object') {
      for (const [sym, cnt] of Object.entries(parsed.inventory as Record<string, unknown>)) {
        if (ELEMENT_BY_SYMBOL[sym] && typeof cnt === 'number' && cnt > 0) {
          validInventory[sym] = Math.floor(cnt);
        }
      }
    }

    const validCompounds: Partial<Record<CompoundId, number>> = {};
    if (parsed.compounds && typeof parsed.compounds === 'object') {
      for (const [cid, cnt] of Object.entries(parsed.compounds as Record<string, unknown>)) {
        if (cid in COMPOUND_BY_ID && typeof cnt === 'number' && cnt > 0) {
          validCompounds[cid as CompoundId] = Math.floor(cnt);
        }
      }
    }

    const validLandmarks: LandmarkId[] = Array.isArray(parsed.landmarks)
      ? Array.from(
          new Set(
            parsed.landmarks.filter(
              (lid): lid is LandmarkId => typeof lid === 'string' && lid in LANDMARK_BY_ID
            )
          )
        )
      : [];

    const mergedMarket = {
      ...fresh.market,
      ...((parsed.market as Record<string, MarketEntry>) ?? {}),
    };

    const validHistory: Record<string, ElementHistoryPoint[]> = {};
    if (parsed.elementHistory && typeof parsed.elementHistory === 'object') {
      for (const [sym, arr] of Object.entries(
        parsed.elementHistory as Record<string, unknown>
      )) {
        if (!ELEMENT_BY_SYMBOL[sym] || !Array.isArray(arr)) continue;
        const pts: ElementHistoryPoint[] = [];
        for (const rawPt of arr) {
          if (!rawPt || typeof rawPt !== 'object') continue;
          const p = rawPt as Partial<ElementHistoryPoint>;
          if (
            typeof p.t === 'number' &&
            Number.isFinite(p.t) &&
            typeof p.price === 'number' &&
            Number.isFinite(p.price) &&
            typeof p.rate === 'number' &&
            Number.isFinite(p.rate) &&
            typeof p.stock === 'number' &&
            Number.isFinite(p.stock)
          ) {
            pts.push({
              t: p.t,
              price: Math.max(0, p.price),
              rate: Math.max(0, Number(p.rate.toFixed(2))),
              stock: Math.max(0, Math.floor(p.stock)),
            });
          }
        }
        if (pts.length > 0) {
          validHistory[sym] =
            pts.length > MAX_HISTORY_POINTS
              ? pts.slice(pts.length - MAX_HISTORY_POINTS)
              : pts;
        }
      }
    }

    const validMegaProjects: Partial<Record<MegaProjectId, number>> = {};
    if (parsed.megaProjects && typeof parsed.megaProjects === 'object') {
      for (const [mpId, stage] of Object.entries(
        parsed.megaProjects as Record<string, unknown>
      )) {
        if (mpId in MEGA_PROJECT_BY_ID && typeof stage === 'number' && Number.isFinite(stage)) {
          const maxStage = MEGA_PROJECT_BY_ID[mpId as MegaProjectId].stages.length;
          const clamped = Math.max(0, Math.min(maxStage, Math.floor(stage)));
          if (clamped > 0) validMegaProjects[mpId as MegaProjectId] = clamped;
        }
      }
    }

    const validPeriod8Inv: Partial<Record<Period8Symbol, number>> = {};
    if (parsed.period8Inventory && typeof parsed.period8Inventory === 'object') {
      for (const [sym, amt] of Object.entries(
        parsed.period8Inventory as Record<string, unknown>
      )) {
        if (sym in PERIOD8_BY_SYMBOL && typeof amt === 'number' && Number.isFinite(amt) && amt > 0) {
          validPeriod8Inv[sym as Period8Symbol] = Math.floor(amt);
        }
      }
    }

    const validPeriod8Disc: Period8Symbol[] = Array.isArray(parsed.period8Discovered)
      ? Array.from(
          new Set(
            parsed.period8Discovered.filter(
              (s): s is Period8Symbol => typeof s === 'string' && s in PERIOD8_BY_SYMBOL
            )
          )
        )
      : [];
    for (const sym of Object.keys(validPeriod8Inv) as Period8Symbol[]) {
      if (!validPeriod8Disc.includes(sym)) validPeriod8Disc.push(sym);
    }

    const validTrophies: TrophyId[] = Array.isArray(parsed.trophies)
      ? Array.from(
          new Set(
            parsed.trophies.filter(
              (id): id is TrophyId => typeof id === 'string' && id in TROPHY_BY_ID
            )
          )
        )
      : [];

    const hydrated: GameState = {
      ...fresh,
      version: SAVE_VERSION,
      runId:
        typeof parsed.runId === 'string' && parsed.runId.trim().length > 0
          ? parsed.runId.slice(0, 64)
          : fresh.runId,
      cash: Math.max(0, Math.floor(parsed.cash)),
      inventory: validInventory,
      compounds: validCompounds,
      landmarks: validLandmarks,
      megaProjects: validMegaProjects,
      period8Inventory: validPeriod8Inv,
      period8Discovered: validPeriod8Disc,
      trophies: validTrophies,
      discovered: Array.from(new Set(validDiscovered)),
      completionCelebrated: Boolean(parsed.completionCelebrated),
      rigs: validRigs,
      upgrades: mergedUpgrades,
      market: mergedMarket,
      marketNextTickAt:
        typeof parsed.marketNextTickAt === 'number'
          ? parsed.marketNextTickAt
          : Date.now() + MARKET_TICK_MS,
      elementHistory: validHistory,
      contracts:
        Array.isArray(parsed.contracts) && parsed.contracts.length > 0
          ? (parsed.contracts as MunicipalContract[]).slice(0, 3)
          : fresh.contracts,
      acceleratorHeat: Math.min(100, Math.max(0, Number(parsed.acceleratorHeat) || 0)),
      acceleratorOverheated: Boolean(parsed.acceleratorOverheated),
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      scanlinesEnabled: Boolean(parsed.scanlinesEnabled),
      stats: {
        ...fresh.stats,
        ...((parsed.stats as Partial<GameState['stats']>) ?? {}),
      },
      lastTickAt:
        typeof parsed.lastTickAt === 'number' ? parsed.lastTickAt : Date.now(),
    };

    return {
      ...hydrated,
      elementHistory: recordElementHistorySnapshot(hydrated, hydrated.lastTickAt, true),
    };
  } catch {
    return null;
  }
}

export function loadGameState(): { state: GameState; offlineReport: OfflineReport | null } {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return { state: createInitialState(Date.now()), offlineReport: null };
    }
    const validated = parseAndValidateSave(raw);
    if (!validated) {
      return { state: createInitialState(Date.now()), offlineReport: null };
    }
    const { nextState, report } = calculateOfflineProgress(validated, Date.now());
    saveGameState(nextState);
    return { state: nextState, offlineReport: report?.shouldShowSummary ? report : null };
  } catch {
    return { state: createInitialState(Date.now()), offlineReport: null };
  }
}
