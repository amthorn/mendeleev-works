export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type SectorId = 'quarry' | 'brine' | 'air' | 'deep_drill' | 'accelerator';

export type SiteId =
  // Sector 1: Surface Quarry & Mines (6 rigs)
  | 'surface_quarry'
  | 'bauxite_pit'
  | 'galena_shaft'
  | 'alloy_mine'
  | 'silver_vein'
  | 'metalloid_drift'
  // Sector 2: Brine, Salts & Evaporites (6 rigs)
  | 'brine_pond'
  | 'lithium_pan'
  | 'halide_vat'
  | 'alkali_well'
  | 'smelter_flue'
  | 'radio_evaporator'
  // Sector 3: Atmospheric & Cryo Towers (2 rigs)
  | 'air_tower'
  | 'noble_still'
  // Sector 4: Deep Core Drills & Rare Earths (9 rigs)
  | 'titanium_bore'
  | 'refractory_drill'
  | 'noble_metal_rig'
  | 'osmium_sink'
  | 'rare_earth_1'
  | 'rare_earth_2'
  | 'rare_earth_3'
  | 'rare_earth_4'
  | 'actinide_shaft'
  // Sector 5: Particle Accelerators & Synthesizers (7 rigs)
  | 'isotope_breeder'
  | 'transuranic_ring'
  | 'fermium_collider'
  | 'transactinide_1'
  | 'transactinide_2'
  | 'superheavy_1'
  | 'superheavy_2';

export type UpgradeId =
  | 'generators'
  | 'geothermal_plants'
  | 'fission_reactors'
  | 'fusion_reactors'
  | 'transmission'
  | 'drills'
  | 'cryo'
  | 'spectrometer';

export type TabId = 'rigs' | 'shop' | 'table' | 'market' | 'menu';

export interface ElementDef {
  z: number;
  symbol: string;
  name: string;
  category: ElementCategory;
  row: number; // 1-7 main table, 8 lanthanides, 9 actinides
  col: number; // 1-18
  tier: 1 | 2 | 3 | 4 | 5;
  baseValue: number;
  siteId: SiteId;
}

export interface ResourceCost {
  cash?: number;
  elements?: Record<string, number>;
  minUpgrade?: { id: UpgradeId; level: number };
  minPowerCapacity?: number;
}

export interface SiteDef {
  id: SiteId;
  sector: SectorId;
  name: string;
  shortName: string;
  tagline: string;
  baseCycleSec: number;
  basePowerMW: number;
  powerPerLevelMW: number;
  maxLevel: number;
  maxRigs: number;
  defaultTarget: string;
  baseBuyCost: ResourceCost;
  accentColor: string;
  tier: 1 | 2 | 3 | 4 | 5;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  shortDesc: string;
  effectSummary: (level: number) => string;
  maxLevel: number;
  keyElements: string[];
  getCost: (nextLevel: number) => ResourceCost;
}

export interface OwnedRig {
  id: string;
  siteId: SiteId;
  rigNumber: number;
  level: number;
  targetSymbol: string;
  progressSec: number;
  autoSell?: boolean;
  autoSellThreshold?: number;
  lastYield: {
    symbol: string;
    amount: number;
    isNew?: boolean;
    discoveryBonus?: number;
    storedAmount?: number;
    soldAmount?: number;
    soldFor?: number;
  } | null;
}

export interface MarketEntry {
  multiplier: number; // 0.70 to 1.60
  prevMultiplier: number;
  trend: 'up' | 'down' | 'flat';
}

export interface MunicipalContract {
  id: string;
  title: string;
  flavor: string;
  requirements: { symbol: string; amount: number }[];
  cashReward: number;
  reputationReward: number;
}

export interface OfflineReport {
  elapsedSec: number;
  capped: boolean;
  shouldShowSummary: boolean;
  elementsGained: Record<string, number>;
  autoSoldBySymbol: Record<string, { qty: number; cash: number }>;
  newDiscoveries: string[];
  discoveryBonusEarned: number;
  autoSoldCash: number;
  autoSoldCount: number;
  totalCashEarned: number;
  totalItems: number;
}

export interface ToastNotice {
  id: string;
  kind: 'discovery' | 'cash' | 'upgrade' | 'info' | 'warn';
  title: string;
  subtitle?: string;
}

export interface GameStats {
  totalCashEarned: number;
  totalElementsSold: number;
  totalHarvests: number;
  contractsCompleted: number;
  playTimeSec: number;
  reputation: number;
  lastOfflineSummary: {
    timestamp: number;
    elapsedSec: number;
    totalItems: number;
    cashEarned?: number;
  } | null;
}

export interface ElementHistoryPoint {
  t: number; // timestamp (ms)
  price: number; // live market unit price ($)
  rate: number; // combined mining rate (units/min) across owned rigs
  stock: number; // current inventory stockpile
}

export interface GameState {
  version: number;
  cash: number;
  inventory: Record<string, number>;
  discovered: string[];
  rigs: OwnedRig[];
  upgrades: Record<UpgradeId, number>;
  market: Record<string, MarketEntry>;
  marketNextTickAt: number;
  elementHistory: Record<string, ElementHistoryPoint[]>;
  contracts: MunicipalContract[];
  acceleratorHeat: number; // 0..100
  acceleratorOverheated: boolean;
  soundEnabled: boolean;
  scanlinesEnabled: boolean;
  stats: GameStats;
  lastTickAt: number;
}
