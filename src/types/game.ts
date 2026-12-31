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
  | 'liquid_helium_chiller'
  | 'magnetic_heat_sink'
  | 'spectrometer';

export type TabId = 'rigs' | 'shop' | 'town' | 'table' | 'market' | 'menu';

export type CompoundId =
  | 'steel_beam'
  | 'brass_valves'
  | 'optic_glass'
  | 'grid_battery'
  | 'tungsten_carbide'
  | 'titanium_alloy'
  | 'superconductor'
  | 'shielded_core';

export type LandmarkId =
  | 'water_tower'
  | 'neon_district'
  | 'optic_spire'
  | 'battery_bank'
  | 'titanium_bridge'
  | 'cryo_observatory'
  | 'assay_mint'
  | 'tokamak_dome';

export type MegaProjectId = 'orbital_elevator' | 'grand_museum' | 'fusion_ring';

export type Period8Symbol = 'Uue' | 'Ubn' | 'Ubu' | 'Ubb' | 'Ubt' | 'Ubq' | 'Ubp' | 'Ubh';

export type TrophyId =
  | 'periodic_laureate'
  | 'million_dollar_utility'
  | 'centimillionaire_utility'
  | 'self_driving_utility'
  | 'grid_titan_10gw'
  | 'total_infrastructure'
  | 'thermal_equilibrium'
  | 'all_green_fleet'
  | 'full_foundry_rigging'
  | 'master_metallurgist'
  | 'grand_capital'
  | 'worlds_fair_patron'
  | 'island_of_stability';

export interface MegaProjectStageDef {
  stage: number; // 1..4
  name: string;
  cost: ResourceCost;
  reputationReward: number;
  perkSummary: string;
}

export interface MegaProjectDef {
  id: MegaProjectId;
  name: string;
  tagline: string;
  accentColor: string;
  perkTrackLabel: string;
  stages: MegaProjectStageDef[];
}

export interface Period8ElementDef {
  z: number; // 119..126
  symbol: Period8Symbol;
  name: string;
  groupLabel: string;
  col: number; // 1..8
  accentColor: string;
  bgColor: string;
  borderColor: string;
  tagline: string;
  physicsNote: string;
  heatPulse: number; // Heat injected into Cyclotron core on synthesis
  cost: ResourceCost;
  period8Precursors?: Partial<Record<Period8Symbol, number>>;
  reputationReward: number;
  baseValue: number;
}

export interface TrophyDef {
  id: TrophyId;
  name: string;
  category: 'collection' | 'economy' | 'engineering' | 'civic';
  description: string;
  accentColor: string;
  reputationReward: number;
}

export interface RigModuleEffect {
  speedBonus?: number; // e.g. 0.25 => +25% mining speed
  powerSavings?: number; // e.g. 0.20 => -20% MW draw
  powerDrawBonus?: number; // e.g. 0.15 => +15% MW draw (overclock trade-off)
  bonusPowerMW?: number; // e.g. 15 => +15 MW municipal grid capacity while equipped
  heatReduction?: number; // e.g. 0.15 => -15% Accelerator heat generation
  autoSellBonus?: number; // e.g. 0.20 => +20% cash on rig auto-sell
  summary: string;
}

export interface CompoundDef {
  id: CompoundId;
  name: string;
  formula: string;
  tagline: string;
  tier: 1 | 2 | 3 | 4 | 5;
  ingredients: Record<string, number>;
  craftCash: number;
  baseSellValue: number;
  moduleEffect: RigModuleEffect;
  accentColor: string;
}

export interface LandmarkDef {
  id: LandmarkId;
  name: string;
  tagline: string;
  tier: 1 | 2 | 3 | 4 | 5;
  cost: ResourceCost;
  reputationReward: number;
  perkLabel: string;
  perkDetail: string;
  accentColor: string;
}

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
  compounds?: Partial<Record<CompoundId, number>>;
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
  baseHeatPerSec?: number; // Accelerator thermal load per rig at Lv.1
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
  moduleId?: CompoundId | null; // Legacy single-slot field (migrated into modules[])
  modules?: (CompoundId | null)[]; // Up to 3 Foundry Gear Module slots (1 at Lv.1, 2 at Lv.3, 3 at Lv.5)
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
  multiplier: number; // 0.70 to 1.60 (up to 1.85 with Optic Signal Spire)
  prevMultiplier: number;
  trend: 'up' | 'down' | 'flat';
}

export interface MunicipalContract {
  id: string;
  title: string;
  flavor: string;
  requirements: { symbol: string; amount: number }[];
  compoundRequirements?: { compoundId: CompoundId; amount: number }[];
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
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface GameStats {
  totalCashEarned: number;
  totalElementsSold: number;
  totalHarvests: number;
  contractsCompleted: number;
  compoundsCrafted?: number;
  compoundsCraftedById?: Partial<Record<CompoundId, number>>;
  peakAutoSellCashPerMin?: number;
  peakAutoSellingRigs?: number;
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
  runId?: string;
  cash: number;
  inventory: Record<string, number>;
  compounds: Partial<Record<CompoundId, number>>;
  landmarks: LandmarkId[];
  megaProjects?: Partial<Record<MegaProjectId, number>>;
  period8Inventory?: Partial<Record<Period8Symbol, number>>;
  period8Discovered?: Period8Symbol[];
  trophies?: TrophyId[];
  discovered: string[];
  completionCelebrated?: boolean;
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
