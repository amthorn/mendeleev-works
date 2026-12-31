import type {
  MegaProjectDef,
  MegaProjectId,
  Period8ElementDef,
  Period8Symbol,
  TrophyDef,
  TrophyId,
} from '../types/game';

/* ==================== OPTION 2: MULTI-STAGE WORLD'S FAIR MEGA-PROJECTS ==================== */

export const MEGA_PROJECTS: MegaProjectDef[] = [
  {
    id: 'orbital_elevator',
    name: 'Orbital Space Elevator',
    tagline:
      'A stratospheric carbon-superconductor tether anchoring Mendeleev Municipal Works to high orbit.',
    accentColor: '#5ce6ff',
    perkTrackLabel: '+10% Global Speed per stage (up to +40%)',
    stages: [
      {
        stage: 1,
        name: 'Stage 1: Bedrock Anchor Pier',
        cost: {
          cash: 3_000_000,
          elements: { C: 120, Ti: 60, W: 40 },
          compounds: { titanium_alloy: 6 },
          minPowerCapacity: 4_500,
        },
        reputationReward: 250,
        perkSummary: '+10% Global Rig Speed',
      },
      {
        stage: 2,
        name: 'Stage 2: Carbon Tether Pylon',
        cost: {
          cash: 8_000_000,
          elements: { C: 200, Nb: 50, Ta: 40, Fl: 10 },
          compounds: { titanium_alloy: 10, superconductor: 6 },
          minPowerCapacity: 6_000,
        },
        reputationReward: 300,
        perkSummary: '+20% Global Rig Speed',
      },
      {
        stage: 3,
        name: 'Stage 3: Stratosphere Climber Relay',
        cost: {
          cash: 18_000_000,
          elements: { C: 260, Pt: 40, W: 80, Cn: 15 },
          compounds: { superconductor: 10, shielded_core: 6 },
          minPowerCapacity: 7_500,
        },
        reputationReward: 400,
        perkSummary: '+30% Global Rig Speed',
      },
      {
        stage: 4,
        name: 'Stage 4: Orbital Ring Dock',
        cost: {
          cash: 35_000_000,
          elements: { C: 320, Og: 20, Ts: 20, He: 120 },
          compounds: { superconductor: 14, shielded_core: 10 },
          minPowerCapacity: 9_000,
        },
        reputationReward: 600,
        perkSummary: '+40% Global Rig Speed',
      },
    ],
  },
  {
    id: 'grand_museum',
    name: "Mendeleev World's Fair Pavilion",
    tagline:
      'A crystalline brass-and-noble-gas civic showcase celebrating all 118 elements before the world.',
    accentColor: '#ffe066',
    perkTrackLabel: '+15% Market & Auto-Sell Cash per stage (up to +60%)',
    stages: [
      {
        stage: 1,
        name: 'Stage 1: Periodic Promenade & Plinth',
        cost: {
          cash: 2_500_000,
          elements: { Au: 40, Ag: 80, Si: 140 },
          compounds: { optic_glass: 8, brass_valves: 10 },
        },
        reputationReward: 250,
        perkSummary: '+15% Market & Auto-Sell Cash',
      },
      {
        stage: 2,
        name: 'Stage 2: Hall of Noble Illumination',
        cost: {
          cash: 6_000_000,
          elements: { He: 100, Ne: 80, Kr: 50, Xe: 40 },
          compounds: { optic_glass: 12, brass_valves: 12 },
        },
        reputationReward: 300,
        perkSummary: '+30% Market & Auto-Sell Cash',
      },
      {
        stage: 3,
        name: 'Stage 3: Crystal Lanthanide Rotunda',
        cost: {
          cash: 14_000_000,
          elements: { Eu: 40, Nd: 60, Gd: 45, Pt: 35 },
          compounds: { optic_glass: 16, titanium_alloy: 10 },
        },
        reputationReward: 400,
        perkSummary: '+45% Market & Auto-Sell Cash',
      },
      {
        stage: 4,
        name: "Stage 4: Golden World's Fair Beacon",
        cost: {
          cash: 28_000_000,
          elements: { Au: 80, Ir: 40, Rh: 40, Lv: 20 },
          compounds: { optic_glass: 20, shielded_core: 8 },
        },
        reputationReward: 600,
        perkSummary: '+60% Market & Auto-Sell Cash',
      },
    ],
  },
  {
    id: 'fusion_ring',
    name: 'Planetary Fusion Halo',
    tagline:
      'A town-spanning superconducting stellarator ring beaming clean fusion capacity and cryo cooling across the valley.',
    accentColor: '#e066ff',
    perkTrackLabel: '+400 MW Grid & +8/s Cooling per stage (up to +1,600 MW & +32/s)',
    stages: [
      {
        stage: 1,
        name: 'Stage 1: Cryogenic Magnet Anchors',
        cost: {
          cash: 4_000_000,
          elements: { He: 140, Nb: 60, Ti: 80 },
          compounds: { superconductor: 8, grid_battery: 6 },
        },
        reputationReward: 300,
        perkSummary: '+400 MW Grid & +8/s Cooling',
      },
      {
        stage: 2,
        name: 'Stage 2: Plasma Containment Arc',
        cost: {
          cash: 10_000_000,
          elements: { U: 60, Pu: 40, W: 80, Li: 120 },
          compounds: { superconductor: 12, shielded_core: 6 },
        },
        reputationReward: 350,
        perkSummary: '+800 MW Grid & +16/s Cooling',
      },
      {
        stage: 3,
        name: 'Stage 3: Dual Stellarator Rings',
        cost: {
          cash: 22_000_000,
          elements: { Cf: 30, Fm: 25, No: 20, He: 180 },
          compounds: { superconductor: 16, shielded_core: 10 },
        },
        reputationReward: 450,
        perkSummary: '+1,200 MW Grid & +24/s Cooling',
      },
      {
        stage: 4,
        name: 'Stage 4: Perpetual Sun-Crown',
        cost: {
          cash: 45_000_000,
          elements: { Og: 25, Ts: 25, Mc: 25, Nh: 25 },
          compounds: { superconductor: 20, shielded_core: 14 },
        },
        reputationReward: 700,
        perkSummary: '+1,600 MW Grid & +32/s Cooling',
      },
    ],
  },
];

export const MEGA_PROJECT_BY_ID: Record<MegaProjectId, MegaProjectDef> = Object.fromEntries(
  MEGA_PROJECTS.map((p) => [p.id, p])
) as Record<MegaProjectId, MegaProjectDef>;

export const TOTAL_MEGA_PROJECT_STAGES = MEGA_PROJECTS.reduce(
  (sum, p) => sum + p.stages.length,
  0
);

/* ==================== OPTION 3: PERIOD 8 — ISLAND OF STABILITY (119–126) ==================== */

export const PERIOD8_ELEMENTS: Period8ElementDef[] = [
  {
    z: 119,
    symbol: 'Uue',
    name: 'Ununennium',
    groupLabel: 'Period 8 Super-Alkali',
    col: 1,
    accentColor: '#ff70a6',
    bgColor: '#36132b',
    borderColor: '#ff70a6',
    tagline: 'First theoretical Period 8 element — an ultra-relativistic alkali atom forged by colliding Francium with Helium-4 plasma.',
    physicsNote: 'Predicted 8s¹ valence shell; relativistic contraction makes it denser and far less reactive than Cesium.',
    heatPulse: 18,
    cost: {
      cash: 2_500_000,
      elements: { Fr: 25, He: 80, Ti: 40 },
      compounds: { superconductor: 4 },
      minPowerCapacity: 5_000,
    },
    reputationReward: 350,
    baseValue: 30_000,
  },
  {
    z: 120,
    symbol: 'Ubn',
    name: 'Unbinilium',
    groupLabel: 'Period 8 Alkaline Earth',
    col: 2,
    accentColor: '#ff9770',
    bgColor: '#381e12',
    borderColor: '#ff9770',
    tagline: 'Theoretical magic-proton candidate synthesized by bombarding Radium targets with high-energy Calcium beams.',
    physicsNote: 'Z=120 is a proposed proton shell closure on the outer rim of the Island of Stability.',
    heatPulse: 20,
    cost: {
      cash: 4_000_000,
      elements: { Ra: 25, Ca: 120, Fe: 80 },
      compounds: { superconductor: 4, shielded_core: 2 },
      minPowerCapacity: 5_500,
    },
    reputationReward: 400,
    baseValue: 40_000,
  },
  {
    z: 121,
    symbol: 'Ubu',
    name: 'Unbiunium',
    groupLabel: 'g-Block Superactinide',
    col: 3,
    accentColor: '#ffd670',
    bgColor: '#362b10',
    borderColor: '#ffd670',
    tagline: 'Gateway to the legendary g-block superactinide series, forged under extreme magnetic confinement.',
    physicsNote: 'First element predicted to exhibit an 8p₁/₂ valence electron before 5g orbitals begin filling.',
    heatPulse: 22,
    cost: {
      cash: 6_000_000,
      elements: { Ac: 25, Ti: 100, La: 40 },
      compounds: { superconductor: 5, shielded_core: 3 },
      minPowerCapacity: 6_000,
    },
    reputationReward: 450,
    baseValue: 55_000,
  },
  {
    z: 122,
    symbol: 'Ubb',
    name: 'Unbibium',
    groupLabel: 'g-Block Superactinide',
    col: 4,
    accentColor: '#70ff94',
    bgColor: '#10341e',
    borderColor: '#70ff94',
    tagline: 'An exotic Thorium-Oganesson fusion product with a shimmering dual-shell electron cloud.',
    physicsNote: 'Long rumored in natural thorium ores; requires sustained collider precision to isolate.',
    heatPulse: 24,
    cost: {
      cash: 8_500_000,
      elements: { Th: 30, Og: 15, W: 60 },
      compounds: { tungsten_carbide: 6, shielded_core: 4 },
      minPowerCapacity: 6_500,
    },
    reputationReward: 500,
    baseValue: 70_000,
  },
  {
    z: 123,
    symbol: 'Ubt',
    name: 'Unbitrium',
    groupLabel: 'g-Block Superactinide',
    col: 5,
    accentColor: '#5ce6ff',
    bgColor: '#0f2c38',
    borderColor: '#5ce6ff',
    tagline: 'High-spin heavy nuclide synthesized from Uranium and Tennessine inside cryogenically stabilized rings.',
    physicsNote: 'Deep 5g orbital hybridization gives Unbitrium unprecedented chemical valence complexity.',
    heatPulse: 26,
    cost: {
      cash: 11_000_000,
      elements: { U: 40, Ts: 15, Nb: 50 },
      compounds: { superconductor: 6, shielded_core: 4 },
      minPowerCapacity: 7_000,
    },
    reputationReward: 600,
    baseValue: 90_000,
  },
  {
    z: 124,
    symbol: 'Ubq',
    name: 'Unbiquadium',
    groupLabel: 'g-Block Superactinide',
    col: 6,
    accentColor: '#7aa6ff',
    bgColor: '#142042',
    borderColor: '#7aa6ff',
    tagline: 'Plutonium-Livermorium synthesis nuclide probing the northern ridge of nuclear stability.',
    physicsNote: 'Predicted to sit near N=184 neutron shell closure, extending fission half-lives by orders of magnitude.',
    heatPulse: 28,
    cost: {
      cash: 14_500_000,
      elements: { Pu: 35, Lv: 18, Pt: 30 },
      compounds: { superconductor: 6, shielded_core: 5 },
      minPowerCapacity: 7_500,
    },
    reputationReward: 700,
    baseValue: 115_000,
  },
  {
    z: 125,
    symbol: 'Ubp',
    name: 'Unbipentium',
    groupLabel: 'g-Block Superactinide',
    col: 7,
    accentColor: '#c78cff',
    bgColor: '#271442',
    borderColor: '#c78cff',
    tagline: 'Curium-Flerovium resonance atom pulsing with violet Cherenkov luminescence.',
    physicsNote: 'Final stepping stone before the doubly-magic Z=126 peak; demands immense cryo stability.',
    heatPulse: 30,
    cost: {
      cash: 19_000_000,
      elements: { Cm: 30, Fl: 20, Ir: 30 },
      compounds: { superconductor: 8, shielded_core: 6 },
      minPowerCapacity: 8_500,
    },
    reputationReward: 850,
    baseValue: 150_000,
  },
  {
    z: 126,
    symbol: 'Ubh',
    name: 'Unbihexium',
    groupLabel: 'Island of Stability Crown',
    col: 8,
    accentColor: '#ffe066',
    bgColor: '#362608',
    borderColor: '#ffe066',
    tagline: 'The mythical doubly-magic crown of Period 8 — synthesized by fusing Californium, Oganesson, and Period 8 seeds.',
    physicsNote: 'The theoretical Z=126, N=184 Island of Stability pinnacle: Mendeleev’s ultimate municipal triumph.',
    heatPulse: 35,
    cost: {
      cash: 28_000_000,
      elements: { Cf: 25, Og: 25, Au: 60 },
      compounds: { superconductor: 10, shielded_core: 8 },
      minPowerCapacity: 10_000,
    },
    period8Precursors: { Uue: 1, Ubn: 1 },
    reputationReward: 1_500,
    baseValue: 250_000,
  },
];

export const PERIOD8_BY_SYMBOL: Record<Period8Symbol, Period8ElementDef> = Object.fromEntries(
  PERIOD8_ELEMENTS.map((el) => [el.symbol, el])
) as Record<Period8Symbol, Period8ElementDef>;

export const TOTAL_PERIOD8_ELEMENTS = PERIOD8_ELEMENTS.length;

/* ==================== OPTION 5: MUNICIPAL ACCREDITATION / TROPHY HALL ==================== */

export const TROPHIES: TrophyDef[] = [
  {
    id: 'periodic_laureate',
    name: 'Periodic Laureate',
    category: 'collection',
    description: 'Discover and illuminate all 118 natural elements on the Periodic Table.',
    accentColor: '#2fd657',
    reputationReward: 500,
  },
  {
    id: 'million_dollar_utility',
    name: '$1M/min Utility',
    category: 'economy',
    description: 'Reach $1,000,000/min in live passive Auto-Sell income across your fleet.',
    accentColor: '#ffe066',
    reputationReward: 400,
  },
  {
    id: 'centimillionaire_utility',
    name: 'Centimillionaire Utility',
    category: 'economy',
    description: 'Earn $100,000,000 in total lifetime cash across your municipal utility.',
    accentColor: '#ffd166',
    reputationReward: 500,
  },
  {
    id: 'self_driving_utility',
    name: 'Self-Driving Utility',
    category: 'economy',
    description: 'Have 100 or more rigs simultaneously auto-selling (above stock threshold and actively earning $/m).',
    accentColor: '#2fd657',
    reputationReward: 450,
  },
  {
    id: 'grid_titan_10gw',
    name: '10 GW Grid Titan',
    category: 'engineering',
    description: 'Expand total clean municipal power capacity to 10,000 MW or more.',
    accentColor: '#5ce6ff',
    reputationReward: 400,
  },
  {
    id: 'total_infrastructure',
    name: 'Total Infrastructure',
    category: 'engineering',
    description: 'Max out all 10 Utility upgrades in the Shop (power plants, transmission, drills, cooling, and spectrometer).',
    accentColor: '#7aa6ff',
    reputationReward: 750,
  },
  {
    id: 'thermal_equilibrium',
    name: 'Thermal Equilibrium',
    category: 'engineering',
    description: 'Operate all 7 Particle Accelerator rig types simultaneously with Cooling ≥ Heat Gen and zero overheat.',
    accentColor: '#6ec6ff',
    reputationReward: 450,
  },
  {
    id: 'all_green_fleet',
    name: 'All-Green Fleet',
    category: 'engineering',
    description: 'Upgrade every owned rig to Lv.5 (green checkmark on every element, with at least 30 rigs).',
    accentColor: '#38c958',
    reputationReward: 500,
  },
  {
    id: 'full_foundry_rigging',
    name: 'Master Outfitter',
    category: 'engineering',
    description: 'Equip Foundry Gear Modules in 100% of all unlocked slots across your fleet (min 30 slots).',
    accentColor: '#ff9770',
    reputationReward: 450,
  },
  {
    id: 'master_metallurgist',
    name: 'Master Metallurgist',
    category: 'economy',
    description: 'Craft (or hold/equip) at least 10 of every single Foundry compound & alloy (all 8 types).',
    accentColor: '#e5ac24',
    reputationReward: 450,
  },
  {
    id: 'grand_capital',
    name: 'Grand Capital Architect',
    category: 'civic',
    description: 'Construct all 8 Civic Landmarks along the Mendeleev Town Skyline.',
    accentColor: '#b580ff',
    reputationReward: 400,
  },
  {
    id: 'worlds_fair_patron',
    name: "World's Fair Patron",
    category: 'civic',
    description: "Complete all 3 Multi-Stage World's Fair Mega-Projects to Stage 4 (12/12 stages).",
    accentColor: '#ffe066',
    reputationReward: 750,
  },
  {
    id: 'island_of_stability',
    name: 'Island of Stability',
    category: 'collection',
    description: 'Synthesize all 8 speculative Period 8 elements (119 Uue through 126 Ubh).',
    accentColor: '#ff70a6',
    reputationReward: 1_000,
  },
];

export const TROPHY_BY_ID: Record<TrophyId, TrophyDef> = Object.fromEntries(
  TROPHIES.map((t) => [t.id, t])
) as Record<TrophyId, TrophyDef>;
