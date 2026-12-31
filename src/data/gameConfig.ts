import { ELEMENTS_BY_SITE } from './elements';
import type { ResourceCost, SectorId, SiteDef, SiteId, UpgradeDef, UpgradeId } from '../types/game';

export const SECTORS: { id: SectorId; label: string; shortLabel: string; color: string }[] = [
  { id: 'quarry', label: 'Quarry & Mines', shortLabel: 'MINES', color: '#d97b29' },
  { id: 'brine', label: 'Brine & Evaporites', shortLabel: 'BRINE', color: '#2596be' },
  { id: 'air', label: 'Atmos & Cryo Gas', shortLabel: 'GAS', color: '#7b5cd6' },
  { id: 'deep_drill', label: 'Deep Core & Rare Earths', shortLabel: 'DEEP', color: '#c9931c' },
  { id: 'accelerator', label: 'Particle Accelerators', shortLabel: 'ACCEL', color: '#cc2952' },
];

export const SITES: SiteDef[] = [
  // ================= SECTOR 1: SURFACE QUARRY & MINES (6 Rigs, 24 Elements) =================
  {
    id: 'surface_quarry',
    sector: 'quarry',
    name: 'Surface Quarry Rig',
    shortName: 'Surface Quarry',
    tagline: 'Open-pit iron, copper, carbon & oxide ore seams.',
    baseCycleSec: 1.0,
    basePowerMW: 4,
    maxLevel: 5,
    maxRigs: 10,
    defaultTarget: 'Cu',
    baseBuyCost: { cash: 75, elements: { Fe: 5, Cu: 4 } },
    accentColor: '#d97b29',
    tier: 1,
  },
  {
    id: 'bauxite_pit',
    sector: 'quarry',
    name: 'Bauxite & Silica Pit',
    shortName: 'Bauxite Pit',
    tagline: 'Clay-rich open pit yielding Al, Si, Ca & Sulfur.',
    baseCycleSec: 1.2,
    basePowerMW: 5,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Si',
    baseBuyCost: { cash: 85, elements: { Fe: 5, C: 5, O: 5 } },
    accentColor: '#c46a34',
    tier: 1,
  },
  {
    id: 'galena_shaft',
    sector: 'quarry',
    name: 'Galena & Tin Shaft',
    shortName: 'Galena Shaft',
    tagline: 'Timber-braced shaft tapping P, Zn, Sn & Lead.',
    baseCycleSec: 1.75,
    basePowerMW: 7,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Zn',
    baseBuyCost: { cash: 185, elements: { Fe: 8, Al: 6, Si: 6 } },
    accentColor: '#7a6855',
    tier: 2,
  },
  {
    id: 'alloy_mine',
    sector: 'quarry',
    name: 'Ferro-Alloy Mine',
    shortName: 'Alloy Mine',
    tagline: 'Hard-rock vein extracting Cr, Mn, Co & Nickel.',
    baseCycleSec: 2.15,
    basePowerMW: 9,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Ni',
    baseBuyCost: { cash: 400, elements: { Fe: 12, Zn: 6, Sn: 6 } },
    accentColor: '#5c7a8c',
    tier: 2,
  },
  {
    id: 'silver_vein',
    sector: 'quarry',
    name: 'Silver & Barite Vein',
    shortName: 'Silver Vein',
    tagline: 'Hydrothermal lode bearing Ag, Ba, Hg & Bismuth.',
    baseCycleSec: 2.75,
    basePowerMW: 12,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Ag',
    baseBuyCost: { cash: 850, elements: { Cu: 14, Pb: 10, Ni: 8 } },
    accentColor: '#8d99ae',
    tier: 2,
  },
  {
    id: 'metalloid_drift',
    sector: 'quarry',
    name: 'Trace Metalloid Drift',
    shortName: 'Metalloid Drift',
    tagline: 'Semiconductor seams yielding Ga, Ge, As & Antimony.',
    baseCycleSec: 4.8,
    basePowerMW: 16,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Ge',
    baseBuyCost: { cash: 1350, elements: { Si: 18, Ag: 6, Cr: 8 } },
    accentColor: '#3b8c9e',
    tier: 3,
  },

  // ================= SECTOR 2: BRINE, SALTS & EVAPORITES (6 Rigs, 23 Elements) =================
  {
    id: 'brine_pond',
    sector: 'brine',
    name: 'Brine Evaporation Pond',
    shortName: 'Brine Pond',
    tagline: 'Sun-baked salt pans concentrating H, Na, Cl & Mg.',
    baseCycleSec: 1.35,
    basePowerMW: 7,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Na',
    baseBuyCost: { cash: 140, elements: { Cu: 8, Fe: 8, O: 8 } },
    accentColor: '#2596be',
    tier: 1,
  },
  {
    id: 'lithium_pan',
    sector: 'brine',
    name: 'Lithium & Potash Pan',
    shortName: 'Lithium Pan',
    tagline: 'Alkaline desert basin harvesting Li, K, B & Fluorine.',
    baseCycleSec: 2.1,
    basePowerMW: 10,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Li',
    baseBuyCost: { cash: 320, elements: { Na: 10, Mg: 8, Ca: 8 } },
    accentColor: '#3ab0b8',
    tier: 2,
  },
  {
    id: 'halide_vat',
    sector: 'brine',
    name: 'Halide Brine Condenser',
    shortName: 'Halide Vat',
    tagline: 'Pressurized brine vats yielding Br, I, Rb & Strontium.',
    baseCycleSec: 2.85,
    basePowerMW: 14,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Br',
    baseBuyCost: { cash: 680, elements: { Cl: 12, Li: 8, K: 10 } },
    accentColor: '#3b6fd4',
    tier: 2,
  },
  {
    id: 'alkali_well',
    sector: 'brine',
    name: 'Alkali Thermal Well',
    shortName: 'Alkali Well',
    tagline: 'Geothermal spring tapping Be, Cs, Se & Tellurium.',
    baseCycleSec: 4.9,
    basePowerMW: 18,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Cs',
    baseBuyCost: { cash: 1250, elements: { Rb: 6, Sr: 8, S: 12 } },
    accentColor: '#d95d4a',
    tier: 3,
  },
  {
    id: 'smelter_flue',
    sector: 'brine',
    name: 'Smelter Flue Collector',
    shortName: 'Flue Collector',
    tagline: 'Electrostatic precipitator capturing Cd, In, Tl & Po.',
    baseCycleSec: 5.5,
    basePowerMW: 24,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'In',
    baseBuyCost: { cash: 2100, elements: { Zn: 14, Pb: 12, Bi: 6 } },
    accentColor: '#439c7f',
    tier: 3,
  },
  {
    id: 'radio_evaporator',
    sector: 'brine',
    name: 'Radiogenic Evaporator',
    shortName: 'Radio Evap.',
    tagline: 'Lead-lined evaporator isolating At, Fr & Radium.',
    baseCycleSec: 6.2,
    basePowerMW: 32,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Ra',
    baseBuyCost: { cash: 3600, elements: { Cs: 6, Ba: 10, Po: 5 } },
    accentColor: '#c94a6a',
    tier: 4,
  },

  // ================= SECTOR 3: ATMOSPHERIC & CRYO TOWERS (2 Rigs, 7 Elements) =================
  {
    id: 'air_tower',
    sector: 'air',
    name: 'Air-Liquefaction Tower',
    shortName: 'Air Tower',
    tagline: 'Cryogenic distillation column drawing N, He, Ne & Ar.',
    baseCycleSec: 2.7,
    basePowerMW: 18,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'N',
    baseBuyCost: { cash: 480, elements: { Al: 12, Na: 10, Cl: 8 } },
    accentColor: '#7b5cd6',
    tier: 2,
  },
  {
    id: 'noble_still',
    sector: 'air',
    name: 'Heavy Noble-Gas Still',
    shortName: 'Noble Still',
    tagline: 'Ultra-cold trace column capturing Kr, Xe & Radon.',
    baseCycleSec: 5.4,
    basePowerMW: 26,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Kr',
    baseBuyCost: { cash: 1650, elements: { He: 10, Ne: 10, Ar: 12 } },
    accentColor: '#5c42b8',
    tier: 3,
  },

  // ================= SECTOR 4: DEEP CORE DRILLS & RARE EARTHS (9 Rigs, 36 Elements) =================
  {
    id: 'titanium_bore',
    sector: 'deep_drill',
    name: 'Titanium-Tungsten Bore',
    shortName: 'Ti-W Bore',
    tagline: 'Deep mantle drill tapping Ti, V, Mo & Tungsten.',
    baseCycleSec: 5.2,
    basePowerMW: 42,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Ti',
    baseBuyCost: {
      cash: 1750,
      elements: { Fe: 20, Cu: 14, Mg: 10, Ar: 8 },
      minUpgrade: { id: 'drills', level: 1 },
    },
    accentColor: '#c9931c',
    tier: 3,
  },
  {
    id: 'refractory_drill',
    sector: 'deep_drill',
    name: 'Refractory Core Drill',
    shortName: 'Refractory Rig',
    tagline: 'High-pressure drill mining Zr, Nb, Hf & Tantalum.',
    baseCycleSec: 5.8,
    basePowerMW: 52,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Zr',
    baseBuyCost: { cash: 3200, elements: { Ti: 10, W: 8, V: 8 } },
    accentColor: '#b57c24',
    tier: 3,
  },
  {
    id: 'noble_metal_rig',
    sector: 'deep_drill',
    name: 'Gold & Platinum Rig',
    shortName: 'Gold-Pt Rig',
    tagline: 'Precious-metal deep shaft yielding Au, Pt, Pd & Rh.',
    baseCycleSec: 6.4,
    basePowerMW: 62,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Au',
    baseBuyCost: { cash: 4800, elements: { Ag: 12, W: 10, Mo: 8 } },
    accentColor: '#e0a819',
    tier: 4,
  },
  {
    id: 'osmium_sink',
    sector: 'deep_drill',
    name: 'Osmium-Iridium Sinker',
    shortName: 'Os-Ir Sinker',
    tagline: 'Ultra-dense mantle sinker for Ru, Os, Ir & Rhenium.',
    baseCycleSec: 6.8,
    basePowerMW: 72,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Os',
    baseBuyCost: { cash: 6400, elements: { Pt: 6, Au: 6, Ta: 8 } },
    accentColor: '#8c6d23',
    tier: 4,
  },
  {
    id: 'rare_earth_1',
    sector: 'deep_drill',
    name: 'Light Rare-Earth Auger',
    shortName: 'Rare-Earth I',
    tagline: 'Monazite sand auger extracting Sc, Y, La & Cerium.',
    baseCycleSec: 6.6,
    basePowerMW: 68,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'La',
    baseBuyCost: { cash: 5800, elements: { Ti: 12, Zr: 10, F: 12 } },
    accentColor: '#b84da8',
    tier: 4,
  },
  {
    id: 'rare_earth_2',
    sector: 'deep_drill',
    name: 'Magnet-Ore Extractor',
    shortName: 'Rare-Earth II',
    tagline: 'High-flux separator refining Pr, Nd, Pm & Samarium.',
    baseCycleSec: 7.0,
    basePowerMW: 78,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Nd',
    baseBuyCost: { cash: 7600, elements: { La: 8, Ce: 8, Co: 12 } },
    accentColor: '#cc52b8',
    tier: 4,
  },
  {
    id: 'rare_earth_3',
    sector: 'deep_drill',
    name: 'Phosphor-Earth Rig',
    shortName: 'Rare-Earth III',
    tagline: 'Luminescent ore rig isolating Eu, Gd, Tb & Dy.',
    baseCycleSec: 7.4,
    basePowerMW: 88,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Eu',
    baseBuyCost: { cash: 9400, elements: { Nd: 8, Sm: 8, Y: 8 } },
    accentColor: '#a83c99',
    tier: 4,
  },
  {
    id: 'rare_earth_4',
    sector: 'deep_drill',
    name: 'Heavy Lanthanide Drill',
    shortName: 'Rare-Earth IV',
    tagline: 'Deep ionic clay drill mining Ho, Er, Tm & Ytterbium.',
    baseCycleSec: 7.8,
    basePowerMW: 98,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'Er',
    baseBuyCost: { cash: 11800, elements: { Gd: 8, Dy: 8, Tb: 6 } },
    accentColor: '#8f2d82',
    tier: 4,
  },
  {
    id: 'actinide_shaft',
    sector: 'deep_drill',
    name: 'Deep Actinide Borehole',
    shortName: 'Actinide Bore',
    tagline: 'Shielded pitchblende shaft yielding Lu, Ac, Th & U.',
    baseCycleSec: 8.2,
    basePowerMW: 115,
    maxLevel: 5,
    maxRigs: 8,
    defaultTarget: 'U',
    baseBuyCost: { cash: 14500, elements: { Pb: 20, W: 12, Er: 6, Yb: 6 } },
    accentColor: '#b8325a',
    tier: 4,
  },

  // ================= SECTOR 5: PARTICLE ACCELERATORS (7 Rigs, 28 Elements) =================
  {
    id: 'isotope_breeder',
    sector: 'accelerator',
    name: 'Isotope Breeder Reactor',
    shortName: 'Isotope Breeder',
    tagline: 'Neutron-flux chamber synthesizing Tc, Pa, Np & Pu.',
    baseCycleSec: 8.4,
    basePowerMW: 140,
    baseHeatPerSec: 3.0,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Np',
    baseBuyCost: {
      cash: 12000,
      elements: { U: 6, W: 10, He: 16 },
      minUpgrade: { id: 'cryo', level: 1 },
      minPowerCapacity: 450,
    },
    accentColor: '#cc2952',
    tier: 5,
  },
  {
    id: 'transuranic_ring',
    sector: 'accelerator',
    name: 'Transuranic Cyclotron',
    shortName: 'Cyclotron I',
    tagline: 'Heavy-ion ring forging Am, Cm, Bk & Californium.',
    baseCycleSec: 9.0,
    basePowerMW: 170,
    baseHeatPerSec: 4.5,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Am',
    baseBuyCost: { cash: 22000, elements: { Np: 6, Pu: 6, He: 20 } },
    accentColor: '#d93860',
    tier: 5,
  },
  {
    id: 'fermium_collider',
    sector: 'accelerator',
    name: 'Heavy Actinide Collider',
    shortName: 'Collider II',
    tagline: 'High-luminosity collider producing Es, Fm, Md & No.',
    baseCycleSec: 9.6,
    basePowerMW: 200,
    baseHeatPerSec: 6.0,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Md',
    baseBuyCost: { cash: 36000, elements: { Cm: 6, Cf: 5, N: 24 } },
    accentColor: '#c2235b',
    tier: 5,
  },
  {
    id: 'transactinide_1',
    sector: 'accelerator',
    name: 'Rutherfordium Beamline',
    shortName: 'Beamline III',
    tagline: 'Superconducting linac synthesizing Lr, Rf, Db & Sg.',
    baseCycleSec: 10.2,
    basePowerMW: 230,
    baseHeatPerSec: 7.5,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Rf',
    baseBuyCost: { cash: 54000, elements: { Fm: 5, Md: 4, Ti: 20 } },
    accentColor: '#a61c58',
    tier: 5,
  },
  {
    id: 'transactinide_2',
    sector: 'accelerator',
    name: 'Hassium Synchrotron',
    shortName: 'Synchrotron IV',
    tagline: 'Magnetic storage ring fusing Bh, Hs, Mt & Ds.',
    baseCycleSec: 10.8,
    basePowerMW: 260,
    baseHeatPerSec: 9.5,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Hs',
    baseBuyCost: { cash: 76000, elements: { Rf: 5, Sg: 4, He: 28 } },
    accentColor: '#91175c',
    tier: 5,
  },
  {
    id: 'superheavy_1',
    sector: 'accelerator',
    name: 'Superheavy Ion Forge',
    shortName: 'Ion Forge V',
    tagline: 'Cold-fusion target chamber creating Rg, Cn, Nh & Fl.',
    baseCycleSec: 11.4,
    basePowerMW: 290,
    baseHeatPerSec: 11.5,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Cn',
    baseBuyCost: { cash: 105000, elements: { Hs: 4, Ds: 4, Au: 10 } },
    accentColor: '#7a1969',
    tier: 5,
  },
  {
    id: 'superheavy_2',
    sector: 'accelerator',
    name: 'Island-of-Stability Ring',
    shortName: 'Stability Ring',
    tagline: 'Pinnacle municipal collider synthesizing Mc, Lv, Ts & Og.',
    baseCycleSec: 12.2,
    basePowerMW: 340,
    baseHeatPerSec: 14.0,
    maxLevel: 5,
    maxRigs: 6,
    defaultTarget: 'Og',
    baseBuyCost: { cash: 145000, elements: { Cn: 4, Fl: 4, Xe: 14, He: 35 } },
    accentColor: '#5d1a75',
    tier: 5,
  },
];

export const SITE_BY_ID: Record<SiteId, SiteDef> = Object.fromEntries(
  SITES.map((s) => [s.id, s])
) as Record<SiteId, SiteDef>;

function roundCleanCash(raw: number): number {
  if (raw < 200) return Math.round(raw);
  if (raw < 2_000) return Math.round(raw / 10) * 10;
  if (raw < 20_000) return Math.round(raw / 50) * 50;
  if (raw < 200_000) return Math.round(raw / 500) * 500;
  return Math.round(raw / 1_000) * 1_000;
}

/**
 * Exponential cost multiplier by tier:
 * Tier 1 = 1.00x (unchanged), Tier 2 ≈ 1.50x, Tier 3 ≈ 2.24x, Tier 4 ≈ 3.34x, Tier 5 = 5.00x.
 */
export function getTierCostMultiplier(tier: 1 | 2 | 3 | 4 | 5): number {
  return Math.pow(5, (tier - 1) / 4);
}

/**
 * Exponential cost multiplier across an upgrade's levels:
 * Level 1 = 1.00x (unchanged), scaling exponentially up to 5.00x at maxLevel.
 */
export function getUpgradeLevelCostMultiplier(nextLevel: number, maxLevel: number): number {
  if (maxLevel <= 1) return 1;
  return Math.pow(5, Math.max(0, nextLevel - 1) / (maxLevel - 1));
}

/**
 * Computes the cost to buy the next rig of a given type based on tier and how many the player already owns.
 * - Tier 1 base costs stay unchanged while higher tiers scale exponentially up to 5x.
 * - Covering a site's initial 3-4 compatible elements uses a gentle ramp (1.22x cash / 1.12x elements),
 *   discounting both free starter Surface Quarry rigs (Cu & Fe).
 * - Stacking extra duplicate rigs beyond the site's compatible element count applies steep exponential scaling (1.85x cash / 1.4x elements).
 */
export function getBuyRigCost(siteId: SiteId, ownedCount: number): ResourceCost {
  const def = SITE_BY_ID[siteId];
  const compatibleCount = Math.max(1, ELEMENTS_BY_SITE[siteId]?.length ?? 4);
  const starterCount = siteId === 'surface_quarry' ? 2 : 0;
  const paidCount = Math.max(0, ownedCount - starterCount);
  const maxCoverageSteps = Math.max(0, compatibleCount - starterCount - 1);
  const coverageSteps = Math.min(paidCount, maxCoverageSteps);
  const stackSteps = Math.max(0, paidCount - maxCoverageSteps);

  const tierCashMult = getTierCostMultiplier(def.tier);
  const copyCashMult = Math.pow(1.22, coverageSteps) * Math.pow(1.85, stackSteps);
  const tierElementMult = Math.pow(1.5, (def.tier - 1) / 4);
  const copyElementMult = Math.pow(1.12, coverageSteps) * Math.pow(1.4, stackSteps);

  const elements: Record<string, number> = {};
  if (def.baseBuyCost.elements) {
    for (const [sym, amt] of Object.entries(def.baseBuyCost.elements)) {
      elements[sym] = Math.max(1, Math.round(amt * tierElementMult * copyElementMult));
    }
  }

  return {
    cash: def.baseBuyCost.cash
      ? roundCleanCash(def.baseBuyCost.cash * tierCashMult * copyCashMult)
      : undefined,
    elements: Object.keys(elements).length > 0 ? elements : undefined,
    minUpgrade: ownedCount === 0 ? def.baseBuyCost.minUpgrade : undefined,
    minPowerCapacity: ownedCount === 0 ? def.baseBuyCost.minPowerCapacity : undefined,
  };
}

/**
 * Leveling up a rig reduces its MW power draw (-12%/lv) and Accelerator heat (-15%/lv),
 * and unlocks extra Foundry Gear Module slots (2nd slot at Lv.3, 3rd slot at Lv.5).
 * Tier 1 Lv.2 stays at the starter cost, scaling exponentially by both rig tier (1x -> 5x) and rig level.
 */
export function getRigLevelUpCost(siteId: SiteId, nextLevel: number): ResourceCost {
  const def = SITE_BY_ID[siteId];
  const siteEls = ELEMENTS_BY_SITE[siteId] ?? [];
  const baseCash = def.baseBuyCost.cash ?? 80;
  const tierCashMult = getTierCostMultiplier(def.tier);
  const cash = roundCleanCash(baseCash * 0.7 * tierCashMult * Math.pow(2.35, nextLevel - 2));

  const elements: Record<string, number> = {};
  // Pick 2 of this rig's own compatible elements so upgrading uses what the rig mines
  const elA = siteEls[0];
  const elB = siteEls[1];
  const qtyBase = def.tier === 1 ? 6 : def.tier === 2 ? 5 : def.tier === 3 ? 4 : def.tier === 4 ? 3 : 2;
  const qty = Math.max(2, Math.round(qtyBase * Math.pow(1.5, nextLevel - 2)));

  if (elA) elements[elA.symbol] = qty;
  if (elB) elements[elB.symbol] = Math.max(1, Math.round(qty * 0.85));

  return { cash, elements };
}

export const BASE_POWER_CAPACITY_MW = 24;
export const POWER_PER_GENERATOR_MW = 40;
export const POWER_PER_GEOTHERMAL_MW = 120;
export const POWER_PER_FISSION_MW = 300;
export const POWER_PER_FUSION_MW = 600;

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'generators',
    name: 'Solar & Steam Generators',
    shortDesc: 'Expands municipal grid capacity (+40 MW per level) to power early & mid-game fleets.',
    effectSummary: (lvl) => `+${lvl * POWER_PER_GENERATOR_MW} MW Grid Capacity`,
    maxLevel: 30,
    keyElements: ['Si', 'Fe', 'Cu', 'Al', 'Zn', 'Mg', 'Ag', 'Ti', 'W', 'U'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        80 * Math.pow(1.36, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 30)
      );
      if (nextLevel <= 3) {
        return { cash, elements: { Fe: 5 * nextLevel, Cu: 4 * nextLevel } };
      }
      if (nextLevel <= 8) {
        return { cash, elements: { Si: 6 * (nextLevel - 2), Cu: 5 * (nextLevel - 2), Al: 5 * (nextLevel - 2) } };
      }
      if (nextLevel <= 12) {
        const k = nextLevel - 8;
        return {
          cash,
          elements: { Ag: 3 * k, Zn: 6 + 3 * k, Mg: 8 + 4 * k },
        };
      }
      if (nextLevel <= 17) {
        const k = nextLevel - 12;
        return { cash, elements: { Ag: 8 + 2 * k, Ti: 4 * k, Si: 18 } };
      }
      if (nextLevel <= 23) {
        const k = nextLevel - 17;
        return {
          cash,
          elements: { Ti: 12 + 3 * k, W: 4 + 3 * k, Ag: 16 },
        };
      }
      return { cash, elements: { U: 2 * (nextLevel - 23), Ti: 18, W: 14 } };
    },
  },
  {
    id: 'geothermal_plants',
    name: 'Geothermal & Molten-Salt Plants',
    shortDesc: 'Deep-crust molten-salt turbines delivering +120 MW per level for heavy Sector 4 drill fleets.',
    effectSummary: (lvl) => `+${lvl * POWER_PER_GEOTHERMAL_MW} MW Grid Capacity`,
    maxLevel: 15,
    keyElements: ['Na', 'Li', 'Ti', 'W', 'Zr', 'Ta', 'Au'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        14_000 * Math.pow(1.42, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 15)
      );
      const minUpgrade = nextLevel === 1 ? { id: 'generators' as const, level: 10 } : undefined;
      if (nextLevel <= 5) {
        return {
          cash,
          elements: { Na: 18 + 6 * nextLevel, Li: 12 + 4 * nextLevel, Ti: 10 + 4 * nextLevel },
          minUpgrade,
        };
      }
      if (nextLevel <= 10) {
        const k = nextLevel - 5;
        return {
          cash,
          elements: { Ti: 18 + 5 * k, W: 10 + 4 * k, Zr: 8 + 3 * k },
        };
      }
      const k = nextLevel - 10;
      return {
        cash,
        elements: { W: 18 + 5 * k, Zr: 14 + 4 * k, Ta: 8 + 3 * k, Au: 4 + 2 * k },
      };
    },
  },
  {
    id: 'fission_reactors',
    name: 'Nuclear Fission Reactors',
    shortDesc: 'Heavy-shielded municipal fission stations generating +300 MW per level for late-game colliders.',
    effectSummary: (lvl) => `+${lvl * POWER_PER_FISSION_MW} MW Grid Capacity`,
    maxLevel: 12,
    keyElements: ['U', 'Th', 'Pb', 'Zr', 'Cd', 'W', 'Pu', 'He'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        65_000 * Math.pow(1.48, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 12)
      );
      const minUpgrade = nextLevel === 1 ? { id: 'geothermal_plants' as const, level: 4 } : undefined;
      if (nextLevel <= 4) {
        return {
          cash,
          elements: { U: 4 + 3 * nextLevel, Pb: 20 + 8 * nextLevel, Zr: 12 + 4 * nextLevel },
          minUpgrade,
        };
      }
      if (nextLevel <= 8) {
        const k = nextLevel - 4;
        return {
          cash,
          elements: { U: 12 + 4 * k, Th: 10 + 3 * k, Cd: 10 + 3 * k, W: 14 + 4 * k },
        };
      }
      const k = nextLevel - 8;
      return {
        cash,
        elements: { U: 20 + 5 * k, Pu: 4 + 3 * k, Pb: 35 + 10 * k, He: 24 + 6 * k },
      };
    },
  },
  {
    id: 'fusion_reactors',
    name: 'Tokamak Fusion Reactors',
    shortDesc: 'Endgame magnetic-confinement fusion stations outputting +600 MW per level to power every rig.',
    effectSummary: (lvl) => `+${lvl * POWER_PER_FUSION_MW} MW Grid Capacity`,
    maxLevel: 10,
    keyElements: ['H', 'He', 'Li', 'Nb', 'Nd', 'W', 'Pt', 'Pu'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        160_000 * Math.pow(1.52, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 10)
      );
      const minUpgrade = nextLevel === 1 ? { id: 'fission_reactors' as const, level: 2 } : undefined;
      if (nextLevel <= 3) {
        return {
          cash,
          elements: { H: 30 + 12 * nextLevel, Li: 20 + 8 * nextLevel, He: 24 + 8 * nextLevel, Nb: 10 + 4 * nextLevel },
          minUpgrade,
        };
      }
      if (nextLevel <= 7) {
        const k = nextLevel - 3;
        return {
          cash,
          elements: { He: 32 + 10 * k, Nb: 16 + 5 * k, Nd: 12 + 4 * k, W: 20 + 6 * k },
        };
      }
      const k = nextLevel - 7;
      return {
        cash,
        elements: { He: 50 + 12 * k, W: 30 + 8 * k, Pt: 10 + 4 * k, Pu: 10 + 4 * k },
      };
    },
  },
  {
    id: 'transmission',
    name: 'Transmission Lines',
    shortDesc: 'Cu & Al wiring cuts power draw (-7%/lv) & boosts cash yield (+15%/lv).',
    effectSummary: (lvl) =>
      `-${Math.min(42, lvl * 7)}% Power Loss • +${lvl * 15}% Cash Yield`,
    maxLevel: 6,
    keyElements: ['Cu', 'Al', 'Ag'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        130 * Math.pow(2.05, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 6)
      );
      const elements: Record<string, number> = {
        Cu: 10 * nextLevel,
        Al: 8 * nextLevel,
      };
      if (nextLevel >= 4) elements.Ag = 4 * (nextLevel - 3);
      return { cash, elements };
    },
  },
  {
    id: 'drills',
    name: 'Tungsten-Ti Drill Heads',
    shortDesc: 'Speeds up all mining rig cycles (-9%/lv) & boosts bonus yield chance.',
    effectSummary: (lvl) => `-${Math.min(45, lvl * 9)}% Cycle Time • +${lvl * 20}% Extra Unit`,
    maxLevel: 5,
    keyElements: ['Fe', 'Cu', 'W', 'Ti'],
    getCost: (nextLevel): ResourceCost => {
      if (nextLevel === 1) {
        return { cash: 100, elements: { Fe: 8, Cu: 6 } };
      }
      const cash = roundCleanCash(
        180 * Math.pow(2.35, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 5)
      );
      return {
        cash,
        elements: {
          Ti: 6 * (nextLevel - 1),
          W: 5 * (nextLevel - 1),
          Fe: 12 * nextLevel,
        },
      };
    },
  },
  {
    id: 'cryo',
    name: 'Cryo-Cooling Loops',
    shortDesc: 'He & N chillers prevent early Accelerator overheat (+2.4/s cool) & boost gas/accel output.',
    effectSummary: (lvl) =>
      lvl === 0
        ? 'No Cryo Loop (Accelerators will overheat!)'
        : `-${(lvl * 2.4).toFixed(1)}/s Heat • +${lvl * 20}% Gas & Accel Output`,
    maxLevel: 6,
    keyElements: ['He', 'N', 'Ar'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        520 * Math.pow(2.15, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 6)
      );
      const elements: Record<string, number> = {
        He: 6 * nextLevel,
        N: 10 * nextLevel,
      };
      if (nextLevel >= 3) elements.Ar = 8 * (nextLevel - 2);
      return { cash, elements };
    },
  },
  {
    id: 'liquid_helium_chiller',
    name: 'Superfluid Helium-4 Chillers',
    shortDesc: 'Sub-2K pressurized Dewar towers adding +4.5/s cooling & -4% heat buildup per level.',
    effectSummary: (lvl) =>
      lvl === 0
        ? 'Requires Cryo-Cooling Loops Lv.4'
        : `-${(lvl * 4.5).toFixed(1)}/s Heat • -${lvl * 4}% Heat Buildup`,
    maxLevel: 8,
    keyElements: ['He', 'Ne', 'N', 'Ti', 'Al', 'Kr'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        16_000 * Math.pow(1.62, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 8)
      );
      const minUpgrade = nextLevel === 1 ? { id: 'cryo' as const, level: 4 } : undefined;
      if (nextLevel <= 4) {
        return {
          cash,
          elements: {
            He: 18 + 6 * nextLevel,
            Ne: 10 + 4 * nextLevel,
            Al: 14 + 5 * nextLevel,
          },
          minUpgrade,
        };
      }
      return {
        cash,
        elements: {
          He: 32 + 6 * (nextLevel - 4),
          Kr: 8 + 4 * (nextLevel - 4),
          Ti: 14 + 5 * (nextLevel - 4),
        },
      };
    },
  },
  {
    id: 'magnetic_heat_sink',
    name: 'Magnetic Flux Heat Sinks',
    shortDesc: 'Superconducting flux radiators adding +8.0/s cooling & -5% heat buildup per level for max fleets.',
    effectSummary: (lvl) =>
      lvl === 0
        ? 'Requires Superfluid Helium-4 Chillers Lv.4'
        : `-${(lvl * 8.0).toFixed(1)}/s Heat • -${lvl * 5}% Heat Buildup`,
    maxLevel: 8,
    keyElements: ['Nb', 'W', 'Xe', 'Pt', 'Au', 'He'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        85_000 * Math.pow(1.65, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 8)
      );
      const minUpgrade =
        nextLevel === 1 ? { id: 'liquid_helium_chiller' as const, level: 4 } : undefined;
      if (nextLevel <= 4) {
        return {
          cash,
          elements: {
            Nb: 10 + 4 * nextLevel,
            W: 12 + 4 * nextLevel,
            Xe: 8 + 3 * nextLevel,
          },
          minUpgrade,
        };
      }
      return {
        cash,
        elements: {
          Nb: 20 + 5 * (nextLevel - 4),
          Pt: 6 + 3 * (nextLevel - 4),
          He: 40 + 8 * (nextLevel - 4),
        },
      };
    },
  },
  {
    id: 'spectrometer',
    name: 'Mass Spectrometer Array',
    shortDesc: 'Refines targeted extraction seams for a +20%/lv chance of double purity yield.',
    effectSummary: (lvl) => `+${lvl * 20}% Double-Yield Refinement Chance`,
    maxLevel: 5,
    keyElements: ['Si', 'Ne', 'Au', 'Ge'],
    getCost: (nextLevel): ResourceCost => {
      const cash = roundCleanCash(
        280 * Math.pow(2.25, nextLevel - 1) * getUpgradeLevelCostMultiplier(nextLevel, 5)
      );
      if (nextLevel <= 2) {
        return { cash, elements: { Si: 10 * nextLevel, Cu: 10 * nextLevel, O: 12 * nextLevel } };
      }
      if (nextLevel === 3) {
        return { cash, elements: { Ne: 10, Ge: 6, Ag: 6 } };
      }
      return { cash, elements: { Au: 4 * (nextLevel - 3), Ne: 12, Xe: 6 } };
    },
  },
];

export const UPGRADE_BY_ID: Record<UpgradeId, UpgradeDef> = Object.fromEntries(
  UPGRADES.map((u) => [u.id, u])
) as Record<UpgradeId, UpgradeDef>;

export function getUpgradesUsingElement(symbol: string): UpgradeDef[] {
  return UPGRADES.filter((u) => u.keyElements.includes(symbol));
}

export interface RankTier {
  minRep: number;
  title: string;
}

export const MUNICIPAL_RANKS: RankTier[] = [
  { minRep: 0, title: 'Apprentice Tinkerer' },
  { minRep: 25, title: 'Quarry Foreman' },
  { minRep: 80, title: 'Utility Superintendent' },
  { minRep: 200, title: 'Borough Chief Engineer' },
  { minRep: 450, title: 'Municipal Commissioner' },
  { minRep: 900, title: 'Grand Alchemist of the Grid' },
];

export function getRankForReputation(rep: number): RankTier {
  let current = MUNICIPAL_RANKS[0];
  for (const r of MUNICIPAL_RANKS) {
    if (rep >= r.minRep) current = r;
  }
  return current;
}

export const CONTRACT_TEMPLATES: { title: string; flavor: string }[] = [
  { title: 'Streetlamp Retrofit', flavor: 'Town Hall wants brighter gas-discharge avenue lamps.' },
  { title: 'Clocktower Gearworks', flavor: 'The central belfry needs freshly smelted brass & alloys.' },
  { title: 'Waterworks Filtration', flavor: 'Purify the south reservoir before the summer fair.' },
  { title: 'Trolley Rail Repair', flavor: 'Line #4 needs conductive overhead wire & tough bearings.' },
  { title: 'Observatory Lens Coat', flavor: 'Professor Orlov ordered reflective vapor coatings.' },
  { title: 'Civic Bakery Ovens', flavor: 'High-heat elements for the town sourdough furnace.' },
  { title: 'Substation Re-Winding', flavor: 'Upgrade the east-side transformer coils against brownouts.' },
  { title: 'Botanical Glasshouse', flavor: 'Trace minerals and framing for the winter conservatory.' },
  { title: 'Steam Ferry Boiler', flavor: 'Corrosion-resistant plates for the Lake Mendeleev ferry.' },
  { title: 'Firehouse Siren Bank', flavor: 'High-resonance alloys for the harbor foghorns.' },
  { title: 'Municipal Telegraph', flavor: 'Clean conductors and insulators for the valley dispatch.' },
  { title: 'Academy Lab Supply', flavor: 'Fresh vials for the Polytechnic chemistry students.' },
];
