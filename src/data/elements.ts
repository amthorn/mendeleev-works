import type { ElementCategory, ElementDef, SiteId } from '../types/game';

export const CATEGORY_META: Record<
  ElementCategory,
  { label: string; shortLabel: string; bg: string; border: string; text: string; glow: string }
> = {
  'alkali-metal': {
    label: 'Alkali Metal',
    shortLabel: 'Alkali',
    bg: '#4b2323',
    border: '#e85d5d',
    text: '#ffd3d3',
    glow: 'rgba(232, 93, 93, 0.38)',
  },
  'alkaline-earth': {
    label: 'Alkaline Earth',
    shortLabel: 'Alk. Earth',
    bg: '#4a321d',
    border: '#e89b48',
    text: '#ffe4c4',
    glow: 'rgba(232, 155, 72, 0.38)',
  },
  'transition-metal': {
    label: 'Transition Metal',
    shortLabel: 'Transition',
    bg: '#3f341b',
    border: '#d9b44a',
    text: '#fff0c2',
    glow: 'rgba(217, 180, 74, 0.35)',
  },
  'post-transition': {
    label: 'Post-Transition',
    shortLabel: 'Post-Trans',
    bg: '#233b33',
    border: '#4ec99e',
    text: '#ccf7e8',
    glow: 'rgba(78, 201, 158, 0.35)',
  },
  metalloid: {
    label: 'Metalloid',
    shortLabel: 'Metalloid',
    bg: '#1c3b47',
    border: '#3ec7db',
    text: '#caf7ff',
    glow: 'rgba(62, 199, 219, 0.36)',
  },
  'reactive-nonmetal': {
    label: 'Reactive Nonmetal',
    shortLabel: 'Nonmetal',
    bg: '#1f3d28',
    border: '#5cd66c',
    text: '#d3ffd8',
    glow: 'rgba(92, 214, 108, 0.36)',
  },
  halogen: {
    label: 'Halogen',
    shortLabel: 'Halogen',
    bg: '#223354',
    border: '#5c9eff',
    text: '#d4e6ff',
    glow: 'rgba(92, 158, 255, 0.38)',
  },
  'noble-gas': {
    label: 'Noble Gas',
    shortLabel: 'Noble Gas',
    bg: '#352652',
    border: '#a97dff',
    text: '#eadcff',
    glow: 'rgba(169, 125, 255, 0.4)',
  },
  lanthanide: {
    label: 'Lanthanide',
    shortLabel: 'Lanthanide',
    bg: '#472546',
    border: '#e574d8',
    text: '#ffd6fa',
    glow: 'rgba(229, 116, 216, 0.38)',
  },
  actinide: {
    label: 'Actinide',
    shortLabel: 'Actinide',
    bg: '#4d1f35',
    border: '#ff5c93',
    text: '#ffd1e1',
    glow: 'rgba(255, 92, 147, 0.42)',
  },
};

type RawEl = [
  z: number,
  symbol: string,
  name: string,
  category: ElementCategory,
  row: number,
  col: number,
  tier: 1 | 2 | 3 | 4 | 5,
  baseValue: number,
  siteId: SiteId,
];

// Complete 118 real elements distributed across 30 specialized rig types (max 4 elements per rig type)
const RAW_ELEMENTS: RawEl[] = [
  // Period 1
  [1, 'H', 'Hydrogen', 'reactive-nonmetal', 1, 1, 1, 6, 'brine_pond'],
  [2, 'He', 'Helium', 'noble-gas', 1, 18, 2, 24, 'air_tower'],

  // Period 2
  [3, 'Li', 'Lithium', 'alkali-metal', 2, 1, 2, 18, 'lithium_pan'],
  [4, 'Be', 'Beryllium', 'alkaline-earth', 2, 2, 3, 55, 'alkali_well'],
  [5, 'B', 'Boron', 'metalloid', 2, 13, 2, 22, 'lithium_pan'],
  [6, 'C', 'Carbon', 'reactive-nonmetal', 2, 14, 1, 4, 'surface_quarry'],
  [7, 'N', 'Nitrogen', 'reactive-nonmetal', 2, 15, 2, 14, 'air_tower'],
  [8, 'O', 'Oxygen', 'reactive-nonmetal', 2, 16, 1, 4, 'surface_quarry'],
  [9, 'F', 'Fluorine', 'halogen', 2, 17, 2, 26, 'lithium_pan'],
  [10, 'Ne', 'Neon', 'noble-gas', 2, 18, 2, 34, 'air_tower'],

  // Period 3
  [11, 'Na', 'Sodium', 'alkali-metal', 3, 1, 1, 9, 'brine_pond'],
  [12, 'Mg', 'Magnesium', 'alkaline-earth', 3, 2, 1, 12, 'brine_pond'],
  [13, 'Al', 'Aluminum', 'post-transition', 3, 13, 1, 7, 'bauxite_pit'],
  [14, 'Si', 'Silicon', 'metalloid', 3, 14, 1, 6, 'bauxite_pit'],
  [15, 'P', 'Phosphorus', 'reactive-nonmetal', 3, 15, 2, 14, 'galena_shaft'],
  [16, 'S', 'Sulfur', 'reactive-nonmetal', 3, 16, 1, 10, 'bauxite_pit'],
  [17, 'Cl', 'Chlorine', 'halogen', 3, 17, 1, 10, 'brine_pond'],
  [18, 'Ar', 'Argon', 'noble-gas', 3, 18, 2, 20, 'air_tower'],

  // Period 4
  [19, 'K', 'Potassium', 'alkali-metal', 4, 1, 2, 14, 'lithium_pan'],
  [20, 'Ca', 'Calcium', 'alkaline-earth', 4, 2, 1, 11, 'bauxite_pit'],
  [21, 'Sc', 'Scandium', 'transition-metal', 4, 3, 4, 210, 'rare_earth_1'],
  [22, 'Ti', 'Titanium', 'transition-metal', 4, 4, 3, 72, 'titanium_bore'],
  [23, 'V', 'Vanadium', 'transition-metal', 4, 5, 3, 85, 'titanium_bore'],
  [24, 'Cr', 'Chromium', 'transition-metal', 4, 6, 2, 30, 'alloy_mine'],
  [25, 'Mn', 'Manganese', 'transition-metal', 4, 7, 2, 28, 'alloy_mine'],
  [26, 'Fe', 'Iron', 'transition-metal', 4, 8, 1, 5, 'surface_quarry'],
  [27, 'Co', 'Cobalt', 'transition-metal', 4, 9, 2, 36, 'alloy_mine'],
  [28, 'Ni', 'Nickel', 'transition-metal', 4, 10, 2, 32, 'alloy_mine'],
  [29, 'Cu', 'Copper', 'transition-metal', 4, 11, 1, 8, 'surface_quarry'],
  [30, 'Zn', 'Zinc', 'transition-metal', 4, 12, 2, 16, 'galena_shaft'],
  [31, 'Ga', 'Gallium', 'post-transition', 4, 13, 3, 62, 'metalloid_drift'],
  [32, 'Ge', 'Germanium', 'metalloid', 4, 14, 3, 74, 'metalloid_drift'],
  [33, 'As', 'Arsenic', 'metalloid', 4, 15, 3, 52, 'metalloid_drift'],
  [34, 'Se', 'Selenium', 'reactive-nonmetal', 4, 16, 3, 58, 'alkali_well'],
  [35, 'Br', 'Bromine', 'halogen', 4, 17, 2, 28, 'halide_vat'],
  [36, 'Kr', 'Krypton', 'noble-gas', 4, 18, 3, 76, 'noble_still'],

  // Period 5
  [37, 'Rb', 'Rubidium', 'alkali-metal', 5, 1, 2, 42, 'halide_vat'],
  [38, 'Sr', 'Strontium', 'alkaline-earth', 5, 2, 2, 34, 'halide_vat'],
  [39, 'Y', 'Yttrium', 'transition-metal', 5, 3, 4, 225, 'rare_earth_1'],
  [40, 'Zr', 'Zirconium', 'transition-metal', 5, 4, 3, 90, 'refractory_drill'],
  [41, 'Nb', 'Niobium', 'transition-metal', 5, 5, 3, 105, 'refractory_drill'],
  [42, 'Mo', 'Molybdenum', 'transition-metal', 5, 6, 3, 110, 'titanium_bore'],
  [43, 'Tc', 'Technetium', 'transition-metal', 5, 7, 5, 520, 'isotope_breeder'],
  [44, 'Ru', 'Ruthenium', 'transition-metal', 5, 8, 4, 180, 'osmium_sink'],
  [45, 'Rh', 'Rhodium', 'transition-metal', 5, 9, 4, 260, 'noble_metal_rig'],
  [46, 'Pd', 'Palladium', 'transition-metal', 5, 10, 4, 230, 'noble_metal_rig'],
  [47, 'Ag', 'Silver', 'transition-metal', 5, 11, 2, 46, 'silver_vein'],
  [48, 'Cd', 'Cadmium', 'transition-metal', 5, 12, 3, 54, 'smelter_flue'],
  [49, 'In', 'Indium', 'post-transition', 5, 13, 3, 78, 'smelter_flue'],
  [50, 'Sn', 'Tin', 'post-transition', 5, 14, 2, 18, 'galena_shaft'],
  [51, 'Sb', 'Antimony', 'metalloid', 5, 15, 3, 56, 'metalloid_drift'],
  [52, 'Te', 'Tellurium', 'metalloid', 5, 16, 3, 68, 'alkali_well'],
  [53, 'I', 'Iodine', 'halogen', 5, 17, 2, 30, 'halide_vat'],
  [54, 'Xe', 'Xenon', 'noble-gas', 5, 18, 3, 96, 'noble_still'],

  // Period 6 (Main)
  [55, 'Cs', 'Cesium', 'alkali-metal', 6, 1, 3, 88, 'alkali_well'],
  [56, 'Ba', 'Barium', 'alkaline-earth', 6, 2, 2, 38, 'silver_vein'],

  // Lanthanides (Row 8, Cols 4-18)
  [57, 'La', 'Lanthanum', 'lanthanide', 8, 4, 4, 220, 'rare_earth_1'],
  [58, 'Ce', 'Cerium', 'lanthanide', 8, 5, 4, 215, 'rare_earth_1'],
  [59, 'Pr', 'Praseodymium', 'lanthanide', 8, 6, 4, 240, 'rare_earth_2'],
  [60, 'Nd', 'Neodymium', 'lanthanide', 8, 7, 4, 265, 'rare_earth_2'],
  [61, 'Pm', 'Promethium', 'lanthanide', 8, 8, 4, 310, 'rare_earth_2'],
  [62, 'Sm', 'Samarium', 'lanthanide', 8, 9, 4, 250, 'rare_earth_2'],
  [63, 'Eu', 'Europium', 'lanthanide', 8, 10, 4, 290, 'rare_earth_3'],
  [64, 'Gd', 'Gadolinium', 'lanthanide', 8, 11, 4, 275, 'rare_earth_3'],
  [65, 'Tb', 'Terbium', 'lanthanide', 8, 12, 4, 340, 'rare_earth_3'],
  [66, 'Dy', 'Dysprosium', 'lanthanide', 8, 13, 4, 355, 'rare_earth_3'],
  [67, 'Ho', 'Holmium', 'lanthanide', 8, 14, 4, 370, 'rare_earth_4'],
  [68, 'Er', 'Erbium', 'lanthanide', 8, 15, 4, 360, 'rare_earth_4'],
  [69, 'Tm', 'Thulium', 'lanthanide', 8, 16, 4, 390, 'rare_earth_4'],
  [70, 'Yb', 'Ytterbium', 'lanthanide', 8, 17, 4, 350, 'rare_earth_4'],
  [71, 'Lu', 'Lutetium', 'lanthanide', 8, 18, 4, 420, 'actinide_shaft'],

  // Period 6 (Continued, Cols 4-18)
  [72, 'Hf', 'Hafnium', 'transition-metal', 6, 4, 4, 165, 'refractory_drill'],
  [73, 'Ta', 'Tantalum', 'transition-metal', 6, 5, 4, 175, 'refractory_drill'],
  [74, 'W', 'Tungsten', 'transition-metal', 6, 6, 3, 95, 'titanium_bore'],
  [75, 'Re', 'Rhenium', 'transition-metal', 6, 7, 4, 215, 'osmium_sink'],
  [76, 'Os', 'Osmium', 'transition-metal', 6, 8, 4, 240, 'osmium_sink'],
  [77, 'Ir', 'Iridium', 'transition-metal', 6, 9, 4, 270, 'osmium_sink'],
  [78, 'Pt', 'Platinum', 'transition-metal', 6, 10, 4, 285, 'noble_metal_rig'],
  [79, 'Au', 'Gold', 'transition-metal', 6, 11, 3, 195, 'noble_metal_rig'],
  [80, 'Hg', 'Mercury', 'post-transition', 6, 12, 3, 66, 'silver_vein'],
  [81, 'Tl', 'Thallium', 'post-transition', 6, 13, 3, 82, 'smelter_flue'],
  [82, 'Pb', 'Lead', 'post-transition', 6, 14, 2, 17, 'galena_shaft'],
  [83, 'Bi', 'Bismuth', 'post-transition', 6, 15, 3, 60, 'silver_vein'],
  [84, 'Po', 'Polonium', 'post-transition', 6, 16, 4, 185, 'smelter_flue'],
  [85, 'At', 'Astatine', 'halogen', 6, 17, 4, 210, 'radio_evaporator'],
  [86, 'Rn', 'Radon', 'noble-gas', 6, 18, 3, 145, 'noble_still'],

  // Period 7 (Main)
  [87, 'Fr', 'Francium', 'alkali-metal', 7, 1, 4, 165, 'radio_evaporator'],
  [88, 'Ra', 'Radium', 'alkaline-earth', 7, 2, 4, 155, 'radio_evaporator'],

  // Actinides (Row 9, Cols 4-18)
  [89, 'Ac', 'Actinium', 'actinide', 9, 4, 4, 490, 'actinide_shaft'],
  [90, 'Th', 'Thorium', 'actinide', 9, 5, 4, 440, 'actinide_shaft'],
  [91, 'Pa', 'Protactinium', 'actinide', 9, 6, 5, 620, 'isotope_breeder'],
  [92, 'U', 'Uranium', 'actinide', 9, 7, 4, 540, 'actinide_shaft'],
  [93, 'Np', 'Neptunium', 'actinide', 9, 8, 5, 920, 'isotope_breeder'],
  [94, 'Pu', 'Plutonium', 'actinide', 9, 9, 5, 980, 'isotope_breeder'],
  [95, 'Am', 'Americium', 'actinide', 9, 10, 5, 1050, 'transuranic_ring'],
  [96, 'Cm', 'Curium', 'actinide', 9, 11, 5, 1120, 'transuranic_ring'],
  [97, 'Bk', 'Berkelium', 'actinide', 9, 12, 5, 1240, 'transuranic_ring'],
  [98, 'Cf', 'Californium', 'actinide', 9, 13, 5, 1380, 'transuranic_ring'],
  [99, 'Es', 'Einsteinium', 'actinide', 9, 14, 5, 1650, 'fermium_collider'],
  [100, 'Fm', 'Fermium', 'actinide', 9, 15, 5, 1780, 'fermium_collider'],
  [101, 'Md', 'Mendelevium', 'actinide', 9, 16, 5, 2200, 'fermium_collider'],
  [102, 'No', 'Nobelium', 'actinide', 9, 17, 5, 2050, 'fermium_collider'],
  [103, 'Lr', 'Lawrencium', 'actinide', 9, 18, 5, 2300, 'transactinide_1'],

  // Period 7 (Transactinides, Cols 4-18)
  [104, 'Rf', 'Rutherfordium', 'transition-metal', 7, 4, 5, 2800, 'transactinide_1'],
  [105, 'Db', 'Dubnium', 'transition-metal', 7, 5, 5, 3000, 'transactinide_1'],
  [106, 'Sg', 'Seaborgium', 'transition-metal', 7, 6, 5, 3250, 'transactinide_1'],
  [107, 'Bh', 'Bohrium', 'transition-metal', 7, 7, 5, 3500, 'transactinide_2'],
  [108, 'Hs', 'Hassium', 'transition-metal', 7, 8, 5, 3800, 'transactinide_2'],
  [109, 'Mt', 'Meitnerium', 'transition-metal', 7, 9, 5, 4100, 'transactinide_2'],
  [110, 'Ds', 'Darmstadtium', 'transition-metal', 7, 10, 5, 4450, 'transactinide_2'],
  [111, 'Rg', 'Roentgenium', 'transition-metal', 7, 11, 5, 5200, 'superheavy_1'],
  [112, 'Cn', 'Copernicium', 'post-transition', 7, 12, 5, 5600, 'superheavy_1'],
  [113, 'Nh', 'Nihonium', 'post-transition', 7, 13, 5, 6200, 'superheavy_1'],
  [114, 'Fl', 'Flerovium', 'post-transition', 7, 14, 5, 6800, 'superheavy_1'],
  [115, 'Mc', 'Moscovium', 'post-transition', 7, 15, 5, 7500, 'superheavy_2'],
  [116, 'Lv', 'Livermorium', 'post-transition', 7, 16, 5, 8400, 'superheavy_2'],
  [117, 'Ts', 'Tennessine', 'halogen', 7, 17, 5, 9600, 'superheavy_2'],
  [118, 'Og', 'Oganesson', 'noble-gas', 7, 18, 5, 12000, 'superheavy_2'],
];

export const ELEMENTS: ElementDef[] = RAW_ELEMENTS.map(
  ([z, symbol, name, category, row, col, tier, baseValue, siteId]) => ({
    z,
    symbol,
    name,
    category,
    row,
    col,
    tier,
    baseValue,
    siteId,
  })
);

export const ELEMENT_BY_SYMBOL: Record<string, ElementDef> = Object.fromEntries(
  ELEMENTS.map((el) => [el.symbol, el])
);

export const ELEMENTS_BY_SITE: Record<SiteId, ElementDef[]> = ELEMENTS.reduce(
  (acc, el) => {
    if (!acc[el.siteId]) acc[el.siteId] = [];
    acc[el.siteId].push(el);
    return acc;
  },
  {} as Record<SiteId, ElementDef[]>
);

export const TOTAL_ELEMENTS = ELEMENTS.length; // 118
