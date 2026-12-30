import { CATEGORY_META, ELEMENT_BY_SYMBOL } from '../data/elements';
import type { ElementDef } from '../types/game';

interface ElementArt64Props {
  symbol: string;
  discovered: boolean;
  className?: string;
}

export type PhysicalState = 'GAS' | 'LIQUID' | 'SOLID' | 'SYNTHETIC';

const GAS_SYMBOLS = new Set(['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn']);
const LIQUID_SYMBOLS = new Set(['Br', 'Hg']);

export function getElementPhysicalState(el: ElementDef): PhysicalState {
  if (el.z >= 95 || el.symbol === 'Tc' || el.symbol === 'Pm') return 'SYNTHETIC';
  if (GAS_SYMBOLS.has(el.symbol)) return 'GAS';
  if (LIQUID_SYMBOLS.has(el.symbol)) return 'LIQUID';
  return 'SOLID';
}

interface Palette {
  bg: string;
  dark: string;
  mid: string;
  hi: string;
  glow: string;
}

/** Authentic element-specific color palettes so every single element has a distinct visual identity */
const ELEMENT_PALETTE_OVERRIDES: Record<string, Partial<Palette>> = {
  H: { bg: '#131d33', dark: '#2968b8', mid: '#59b8ff', hi: '#d4f2ff', glow: '#a8e6ff' },
  He: { bg: '#26182e', dark: '#b85c38', mid: '#ff9e6b', hi: '#ffe4c4', glow: '#ffd1a8' },
  Li: { bg: '#29171e', dark: '#8f4759', mid: '#d98a9e', hi: '#ffe0e8', glow: '#ff6b93' },
  Be: { bg: '#152b22', dark: '#1e8a5c', mid: '#48d696', hi: '#c7ffe4', glow: '#82f7c2' },
  B: { bg: '#24221d', dark: '#4a4339', mid: '#7d7365', hi: '#c4b8a6', glow: '#70e070' },
  C: { bg: '#181c24', dark: '#30394a', mid: '#74d6ff', hi: '#ffffff', glow: '#b8f2ff' },
  N: { bg: '#142436', dark: '#3278b8', mid: '#78c8f5', hi: '#f0faff', glow: '#c4ecff' },
  O: { bg: '#12263a', dark: '#1d75c2', mid: '#52b8ff', hi: '#d9f4ff', glow: '#9ee0ff' },
  F: { bg: '#262918', dark: '#9e9c28', mid: '#e8e858', hi: '#ffffbd', glow: '#f7ff99' },
  Ne: { bg: '#2b1214', dark: '#cc291f', mid: '#ff5238', hi: '#ffd4a8', glow: '#ff7047' },
  Na: { bg: '#2b2416', dark: '#8f7d52', mid: '#d4c8a6', hi: '#ffffff', glow: '#ffd447' },
  Mg: { bg: '#1d242e', dark: '#7c8c9e', mid: '#cfdbe8', hi: '#ffffff', glow: '#fffbe0' },
  Al: { bg: '#1d2530', dark: '#6d7f94', mid: '#b8c8db', hi: '#f2f7fc', glow: '#dceeff' },
  Si: { bg: '#16212e', dark: '#3a506b', mid: '#6e8eb0', hi: '#b8dcff', glow: '#5ce0ff' },
  P: { bg: '#2b1815', dark: '#a62c1e', mid: '#e85838', hi: '#ffdf9e', glow: '#ff9e47' },
  S: { bg: '#292412', dark: '#b89614', mid: '#f2d429', hi: '#fff9b0', glow: '#ffe852' },
  Cl: { bg: '#182b1c', dark: '#479c36', mid: '#98e858', hi: '#e6ffb8', glow: '#c2ff70' },
  Ar: { bg: '#1c1833', dark: '#6247c9', mid: '#9e82ff', hi: '#ebe0ff', glow: '#bfa8ff' },
  K: { bg: '#261b2e', dark: '#7d5c94', mid: '#c4a8d9', hi: '#f5ebff', glow: '#d99eff' },
  Ca: { bg: '#262520', dark: '#8f8b7d', mid: '#d4cfc0', hi: '#ffffff', glow: '#ff9e6b' },
  Ti: { bg: '#1c2430', dark: '#54687d', mid: '#9eb4cc', hi: '#e8f3ff', glow: '#82d9ff' },
  V: { bg: '#1b262c', dark: '#486e82', mid: '#7eb2cc', hi: '#d4f0ff', glow: '#66e0d4' },
  Cr: { bg: '#1e242e', dark: '#69788c', mid: '#c4d2e3', hi: '#ffffff', glow: '#a8e0ff' },
  Mn: { bg: '#291c26', dark: '#7d4d6e', mid: '#bf8cb0', hi: '#f5dff0', glow: '#e882c8' },
  Fe: { bg: '#261b18', dark: '#5e4b45', mid: '#948682', hi: '#dce3eb', glow: '#ff8a3d' },
  Co: { bg: '#141e36', dark: '#1d4ea8', mid: '#4287f5', hi: '#c7e0ff', glow: '#6eb2ff' },
  Ni: { bg: '#1d2621', dark: '#647d6c', mid: '#a8bfa9', hi: '#ebfae8', glow: '#82e89e' },
  Cu: { bg: '#2b1914', dark: '#9e4722', mid: '#e07a42', hi: '#ffd4a8', glow: '#4ec99e' },
  Zn: { bg: '#1d242e', dark: '#61758a', mid: '#9eb4c9', hi: '#e3f0fc', glow: '#78d6ff' },
  Ga: { bg: '#1a2630', dark: '#5c7c94', mid: '#a3c8e0', hi: '#f0faff', glow: '#82e8ff' },
  Ge: { bg: '#1b212c', dark: '#4b5a6e', mid: '#8699b0', hi: '#d9e6f5', glow: '#52e0d4' },
  As: { bg: '#212224', dark: '#52575e', mid: '#8c949e', hi: '#d4dce6', glow: '#b8ff70' },
  Se: { bg: '#2b161b', dark: '#8c2838', mid: '#cc4e5c', hi: '#ffb8c2', glow: '#ff667a' },
  Br: { bg: '#2b1412', dark: '#7d1e14', mid: '#c43e25', hi: '#ff9670', glow: '#ff6b47' },
  Kr: { bg: '#162430', dark: '#478fb8', mid: '#94dcff', hi: '#ffffff', glow: '#c2f0ff' },
  Rb: { bg: '#2b151e', dark: '#9e2948', mid: '#e06080', hi: '#ffd4e0', glow: '#ff4778' },
  Sr: { bg: '#2e1618', dark: '#b82936', mid: '#f2626b', hi: '#ffd4d8', glow: '#ff3847' },
  Ag: { bg: '#1d222b', dark: '#7d8a9c', mid: '#cfdbe8', hi: '#ffffff', glow: '#e8f4ff' },
  Sn: { bg: '#222429', dark: '#6d7580', mid: '#b0b9c4', hi: '#eef4fa', glow: '#d4e6f5' },
  I: { bg: '#21142e', dark: '#5c2494', mid: '#a25ce8', hi: '#ebd6ff', glow: '#c98aff' },
  Xe: { bg: '#151c36', dark: '#2d54c9', mid: '#6e9eff', hi: '#e6f0ff', glow: '#8fb8ff' },
  Cs: { bg: '#292214', dark: '#b58d24', mid: '#f0cf62', hi: '#fff8c7', glow: '#66d6ff' },
  Ba: { bg: '#18291d', dark: '#478f54', mid: '#88d994', hi: '#d9ffe0', glow: '#78ff8c' },
  W: { bg: '#241e18', dark: '#4f5a66', mid: '#8c99a8', hi: '#fff2b0', glow: '#ffcf47' },
  Os: { bg: '#141e2e', dark: '#365885', mid: '#6e9bc9', hi: '#d4ebff', glow: '#8fd0ff' },
  Ir: { bg: '#1f232e', dark: '#697894', mid: '#b8c7e0', hi: '#ffffff', glow: '#a8d4ff' },
  Pt: { bg: '#1f2329', dark: '#7a8494', mid: '#c9d4e3', hi: '#ffffff', glow: '#e0f0ff' },
  Au: { bg: '#291f10', dark: '#b87d10', mid: '#f2be29', hi: '#fff7b0', glow: '#ffe452' },
  Hg: { bg: '#1c222b', dark: '#69788a', mid: '#b8c7d9', hi: '#ffffff', glow: '#d4eeff' },
  Pb: { bg: '#1a1e24', dark: '#404854', mid: '#6e7887', hi: '#aeb9c7', glow: '#8c9eb5' },
  Bi: { bg: '#1c182b', dark: '#42a8cc', mid: '#e868c8', hi: '#ffe066', glow: '#70f2ff' },
  Rn: { bg: '#2b141a', dark: '#9e2438', mid: '#e84c5c', hi: '#ffd4a8', glow: '#ff7852' },
  Ra: { bg: '#14291b', dark: '#299e4b', mid: '#5ce882', hi: '#d9ffe4', glow: '#70ff98' },
  Nd: { bg: '#261830', dark: '#7538a8', mid: '#b878eb', hi: '#f0dbff', glow: '#d99eff' },
  Eu: { bg: '#2e141c', dark: '#b82544', mid: '#ff5c78', hi: '#ffd4dc', glow: '#ff4769' },
  Tb: { bg: '#142b1c', dark: '#24994a', mid: '#52e07c', hi: '#d4ffe0', glow: '#66ff94' },
  Dy: { bg: '#152436', dark: '#296ec2', mid: '#62b0ff', hi: '#d9eeff', glow: '#78c8ff' },
  Er: { bg: '#2e1624', dark: '#b83878', mid: '#f27ab8', hi: '#ffd9ed', glow: '#ff94cc' },
  Th: { bg: '#1e242b', dark: '#5e7385', mid: '#9eb8cc', hi: '#e6f5ff', glow: '#70e8b8' },
  U: { bg: '#132619', dark: '#1e8a3c', mid: '#48e86b', hi: '#d4ffde', glow: '#62ff82' },
  Pu: { bg: '#2e1414', dark: '#a6221c', mid: '#f25c38', hi: '#ffe0a8', glow: '#ff7042' },
  Og: { bg: '#16112b', dark: '#7b2cbf', mid: '#38e4ae', hi: '#ffffff', glow: '#ff5c93' },
};

function getPaletteForElement(el: ElementDef): Palette {
  const meta = CATEGORY_META[el.category];
  const base: Palette = {
    bg: '#16202e',
    dark: meta.bg,
    mid: meta.border,
    hi: meta.text,
    glow: meta.border,
  };
  const override = ELEMENT_PALETTE_OVERRIDES[el.symbol];
  return override ? { ...base, ...override } : base;
}

export function ElementArt64({
  symbol,
  discovered,
  className = 'w-20 h-20',
}: ElementArt64Props) {
  const el = ELEMENT_BY_SYMBOL[symbol];
  if (!el) return null;

  const pal = getPaletteForElement(el);

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 64 64"
        shapeRendering="crispEdges"
        className="w-full h-full block"
        style={
          discovered
            ? undefined
            : { filter: 'brightness(0.24) saturate(0.25) contrast(1.35)' }
        }
        aria-hidden="true"
      >
        {renderElementArtwork(el, pal)}
      </svg>
      {!discovered && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="font-pixel text-base text-[#9ab0c7] drop-shadow-[2px_2px_0_#0c121a]">
            ?
          </span>
        </div>
      )}
    </div>
  );
}

function renderElementArtwork(el: ElementDef, p: Palette) {
  // ===== BESPOKE HERO ARTWORK FOR ICONIC ELEMENTS =====
  switch (el.symbol) {
    case 'H':
      // Protium Star-Orb & Single Orbiting Electron
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="8" y="8" width="2" height="2" fill="#82d4ff" />
          <rect x="52" y="12" width="2" height="2" fill="#ffffff" />
          <rect x="12" y="50" width="2" height="2" fill="#82d4ff" />
          {/* Orbit ring */}
          <rect x="12" y="28" width="40" height="8" fill="#1e3c63" />
          <rect x="16" y="18" width="32" height="28" fill="#182e4d" />
          <rect x="20" y="20" width="24" height="24" fill={p.bg} />
          {/* Glowing Hydrogen Proton Core */}
          <rect x="22" y="22" width="20" height="20" fill={p.dark} />
          <rect x="24" y="24" width="16" height="16" fill={p.mid} />
          <rect x="27" y="27" width="10" height="10" fill={p.hi} />
          <rect x="29" y="29" width="6" height="6" fill="#ffffff" />
          {/* Single orbiting electron */}
          <rect x="46" y="14" width="8" height="8" fill="#182028" />
          <rect x="48" y="16" width="4" height="4" fill="#ffe066" />
          <rect x="49" y="17" width="2" height="2" fill="#ffffff" />
        </>
      );

    case 'C':
      // Faceted Sparkling Diamond + Dark Graphite Base
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Graphite Pedestal */}
          <rect x="12" y="44" width="40" height="14" fill="#10131a" />
          <rect x="14" y="46" width="36" height="10" fill="#2e3645" />
          <rect x="16" y="46" width="32" height="3" fill="#525f75" />
          {/* Faceted Diamond Crystal */}
          <rect x="18" y="12" width="28" height="10" fill="#10131a" />
          <rect x="12" y="20" width="40" height="10" fill="#10131a" />
          <rect x="18" y="30" width="28" height="8" fill="#10131a" />
          <rect x="24" y="38" width="16" height="8" fill="#10131a" />
          <rect x="20" y="14" width="24" height="8" fill="#74d6ff" />
          <rect x="14" y="22" width="36" height="8" fill="#4aa8e0" />
          <rect x="20" y="30" width="24" height="6" fill="#3282bd" />
          <rect x="26" y="36" width="12" height="6" fill="#225f91" />
          {/* Specular facets */}
          <rect x="22" y="14" width="10" height="6" fill="#ffffff" />
          <rect x="18" y="22" width="12" height="4" fill="#c7f2ff" />
          <rect x="36" y="22" width="8" height="4" fill="#99e6ff" />
          {/* Sparkles */}
          <rect x="10" y="10" width="4" height="4" fill="#ffffff" />
          <rect x="50" y="14" width="3" height="3" fill="#c7f2ff" />
        </>
      );

    case 'N':
      // Liquid Nitrogen Dewar Flask billowing Cryo-Fog
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Cryo vapor plumes */}
          <rect x="14" y="6" width="14" height="8" fill="#dff5ff" />
          <rect x="34" y="4" width="16" height="8" fill="#ffffff" />
          <rect x="22" y="12" width="20" height="8" fill="#bfe8ff" />
          {/* Insulated Dewar Flask */}
          <rect x="24" y="18" width="16" height="10" fill="#182028" />
          <rect x="26" y="20" width="12" height="8" fill="#a8bed4" />
          <rect x="14" y="26" width="36" height="30" fill="#182028" />
          <rect x="16" y="28" width="32" height="26" fill="#4682b4" />
          <rect x="18" y="28" width="10" height="26" fill="#82c4f5" />
          <rect x="20" y="28" width="4" height="26" fill="#e6f7ff" />
          {/* Frost Band */}
          <rect x="16" y="38" width="32" height="6" fill="#ffffff" />
          <rect x="22" y="40" width="20" height="2" fill="#52b8ff" />
        </>
      );

    case 'O':
      // Pale-Blue Liquid Oxygen Sphere & Rising Bubbles
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="16" y="14" width="32" height="36" fill="#182028" />
          <rect x="12" y="18" width="40" height="28" fill="#182028" />
          <rect x="18" y="16" width="28" height="32" fill={p.dark} />
          <rect x="14" y="20" width="36" height="24" fill={p.mid} />
          <rect x="18" y="20" width="16" height="12" fill={p.hi} />
          <rect x="20" y="22" width="8" height="6" fill="#ffffff" />
          {/* Rising O2 double bubbles */}
          <rect x="44" y="10" width="6" height="6" fill="#d9f4ff" />
          <rect x="50" y="14" width="6" height="6" fill="#82d4ff" />
          <rect x="10" y="46" width="6" height="6" fill="#9ee0ff" />
        </>
      );

    case 'Fe':
      // Forged Iron Anvil & Orange Forge Sparks
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Forge glow */}
          <rect x="8" y="46" width="48" height="12" fill="#4a2216" />
          {/* Anvil Silhouette */}
          <rect x="8" y="22" width="48" height="12" fill="#10141a" />
          <rect x="18" y="34" width="26" height="10" fill="#10141a" />
          <rect x="12" y="44" width="38" height="10" fill="#10141a" />
          <rect x="10" y="24" width="44" height="8" fill="#7c8a99" />
          <rect x="12" y="24" width="40" height="3" fill="#c7d4e3" />
          <rect x="20" y="34" width="22" height="10" fill="#525f6e" />
          <rect x="14" y="46" width="34" height="6" fill="#697787" />
          {/* Forge Sparks */}
          <rect x="20" y="12" width="4" height="4" fill="#ff9e3d" />
          <rect x="30" y="8" width="4" height="4" fill="#ffe066" />
          <rect x="42" y="14" width="4" height="4" fill="#ff6b38" />
          <rect x="26" y="18" width="3" height="3" fill="#ffffff" />
        </>
      );

    case 'Cu':
      // Gleaming Wound Copper Wire Coil Spool
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Wooden Spool Flanges */}
          <rect x="10" y="12" width="44" height="8" fill="#182028" />
          <rect x="12" y="14" width="40" height="4" fill="#8f5c2e" />
          <rect x="10" y="44" width="44" height="8" fill="#182028" />
          <rect x="12" y="46" width="40" height="4" fill="#8f5c2e" />
          {/* Wound Copper Coils */}
          <rect x="14" y="20" width="36" height="24" fill="#182028" />
          {[22, 26, 30, 34, 38].map((y) => (
            <g key={y}>
              <rect x="16" y={y} width="32" height="3" fill="#d96b32" />
              <rect x="20" y={y} width="12" height="2" fill="#ffb882" />
              <rect x="22" y={y} width="4" height="1" fill="#fff0d9" />
            </g>
          ))}
          {/* Verdigris patina accent */}
          <rect x="44" y="48" width="8" height="6" fill="#4ec99e" />
        </>
      );

    case 'Au':
      // Stacked Gleaming 24K Gold Bullion Bars
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Bottom 2 Gold Bars */}
          <rect x="6" y="34" width="26" height="18" fill="#182028" />
          <rect x="8" y="36" width="22" height="14" fill="#d99a14" />
          <rect x="10" y="36" width="18" height="6" fill="#ffd947" />
          <rect x="12" y="36" width="8" height="3" fill="#fff9c4" />
          <rect x="32" y="34" width="26" height="18" fill="#182028" />
          <rect x="34" y="36" width="22" height="14" fill="#d99a14" />
          <rect x="36" y="36" width="18" height="6" fill="#ffd947" />
          <rect x="38" y="36" width="8" height="3" fill="#fff9c4" />
          {/* Top Center Gold Bar */}
          <rect x="18" y="18" width="28" height="18" fill="#182028" />
          <rect x="20" y="20" width="24" height="14" fill="#e5a81c" />
          <rect x="22" y="20" width="20" height="6" fill="#ffe452" />
          <rect x="24" y="20" width="10" height="3" fill="#ffffff" />
          {/* Sparkles */}
          <rect x="12" y="12" width="4" height="4" fill="#ffffff" />
          <rect x="48" y="14" width="4" height="4" fill="#ffe452" />
          <rect x="52" y="24" width="2" height="2" fill="#ffffff" />
        </>
      );

    case 'S':
      // Vivid Canary-Yellow Orthorhombic Volcanic Sulfur Crystals
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="8" y="46" width="48" height="12" fill="#3b362b" />
          {/* Tall center crystal */}
          <rect x="22" y="10" width="20" height="40" fill="#182028" />
          <rect x="24" y="12" width="16" height="36" fill="#e5c11a" />
          <rect x="26" y="12" width="7" height="36" fill="#fff066" />
          <rect x="28" y="14" width="3" height="20" fill="#ffffff" />
          {/* Side crystals */}
          <rect x="10" y="24" width="14" height="26" fill="#182028" />
          <rect x="12" y="26" width="10" height="22" fill="#ccaa14" />
          <rect x="13" y="26" width="4" height="22" fill="#ffe847" />
          <rect x="40" y="22" width="14" height="28" fill="#182028" />
          <rect x="42" y="24" width="10" height="24" fill="#d9b516" />
          <rect x="44" y="24" width="4" height="24" fill="#fff280" />
        </>
      );

    case 'Bi':
      // Iconic Rainbow Stepped Bismuth Hopper Crystal
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="8" y="8" width="48" height="48" fill="#10141c" />
          <rect x="10" y="10" width="44" height="44" fill="#36b8d9" />
          <rect x="14" y="14" width="36" height="36" fill="#182028" />
          <rect x="16" y="16" width="32" height="32" fill="#e85cd6" />
          <rect x="20" y="20" width="24" height="24" fill="#182028" />
          <rect x="22" y="22" width="20" height="20" fill="#ffe047" />
          <rect x="26" y="26" width="12" height="12" fill="#182028" />
          <rect x="28" y="28" width="8" height="8" fill="#62f598" />
          <rect x="10" y="10" width="12" height="3" fill="#ffffff" />
          <rect x="16" y="16" width="10" height="2" fill="#ffffff" />
        </>
      );

    case 'W':
      // Incandescent Glowing Tungsten Filament Bulb
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          {/* Glass Bulb */}
          <rect x="18" y="8" width="28" height="32" fill="#182028" />
          <rect x="14" y="12" width="36" height="22" fill="#182028" />
          <rect x="20" y="10" width="24" height="28" fill="#3a3022" />
          <rect x="16" y="14" width="32" height="18" fill="#4f3e26" />
          {/* Bright White-Gold Glowing Filament */}
          <rect x="24" y="18" width="16" height="10" fill="#ffae24" />
          <rect x="26" y="20" width="12" height="6" fill="#ffe866" />
          <rect x="28" y="21" width="8" height="4" fill="#ffffff" />
          {/* Lead wires */}
          <rect x="26" y="28" width="2" height="12" fill="#cfd8e8" />
          <rect x="36" y="28" width="2" height="12" fill="#cfd8e8" />
          {/* Brass Screw Base */}
          <rect x="22" y="40" width="20" height="16" fill="#182028" />
          <rect x="24" y="42" width="16" height="12" fill="#b88a28" />
          <rect x="24" y="45" width="16" height="2" fill="#7a5710" />
          <rect x="24" y="49" width="16" height="2" fill="#7a5710" />
        </>
      );

    case 'Si':
    case 'Ge':
      // Gleaming Circular Semiconductor Wafer with Circuit Grid
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="14" y="8" width="36" height="48" fill="#182028" />
          <rect x="8" y="14" width="48" height="36" fill="#182028" />
          <rect x="16" y="10" width="32" height="44" fill={p.mid} />
          <rect x="10" y="16" width="44" height="32" fill={p.mid} />
          <rect x="14" y="14" width="24" height="12" fill={p.hi} />
          {/* Die grid lines */}
          {[20, 28, 36, 44].map((pos) => (
            <g key={pos}>
              <rect x="14" y={pos} width="36" height="1" fill={p.dark} />
              <rect x={pos} y="14" width="1" height="36" fill={p.dark} />
            </g>
          ))}
          <rect x="20" y="20" width="8" height="8" fill={p.glow} opacity="0.7" />
          <rect x="36" y="28" width="8" height="8" fill="#ffffff" opacity="0.6" />
        </>
      );

    case 'Hg':
      // Mirror-Bright Liquid Mercury Droplets in Steel Dish
      return (
        <>
          <rect width="64" height="64" fill={p.bg} />
          <rect x="6" y="34" width="52" height="20" fill="#182028" />
          <rect x="8" y="36" width="48" height="16" fill="#465466" />
          <rect x="12" y="38" width="40" height="10" fill="#222a36" />
          {/* Main Quicksilver Bead */}
          <rect x="14" y="24" width="26" height="20" fill="#182028" />
          <rect x="16" y="26" width="22" height="16" fill="#9eb0c4" />
          <rect x="18" y="28" width="14" height="8" fill="#e6f2ff" />
          <rect x="20" y="29" width="6" height="4" fill="#ffffff" />
          {/* Secondary Droplet */}
          <rect x="40" y="32" width="12" height="12" fill="#182028" />
          <rect x="42" y="34" width="8" height="8" fill="#c4d6e8" />
          <rect x="44" y="35" width="3" height="3" fill="#ffffff" />
        </>
      );
  }

  // ===== CATEGORY-SPECIFIC 64x64 SPECIMEN TEMPLATES (UNIQUELY TINTED & SHAPED BY ATOMIC NUMBER) =====
  const variant = el.z % 3;

  // 1. NOBLE GASES — Classic Glowing Glass Gas-Discharge Tube
  if (el.category === 'noble-gas') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        {/* Electrode end-caps */}
        <rect x="6" y="20" width="10" height="24" fill="#182028" />
        <rect x="8" y="22" width="6" height="20" fill="#b88a28" />
        <rect x="48" y="20" width="10" height="24" fill="#182028" />
        <rect x="50" y="22" width="6" height="20" fill="#b88a28" />
        {/* Glass Tube & Vivid Spectral Plasma */}
        <rect x="16" y="22" width="32" height="20" fill="#182028" />
        <rect x="16" y="24" width="32" height="16" fill={p.dark} />
        <rect x="16" y="26" width="32" height="12" fill={p.mid} />
        <rect x="18" y="29" width="28" height="6" fill={p.hi} />
        <rect x="20" y="31" width="24" height="2" fill="#ffffff" />
        {/* Ambient spectral halo dots */}
        <rect x="20" y="12" width="4" height="4" fill={p.glow} />
        <rect x="40" y="14" width="3" height="3" fill={p.hi} />
        <rect x="30" y="48" width="4" height="4" fill={p.glow} />
      </>
    );
  }

  // 2. HALOGENS — Sealed Glass Ampoule with Fuming Colored Vapor/Liquid
  if (el.category === 'halogen') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        {/* Sealed tapered ampoule neck */}
        <rect x="26" y="6" width="12" height="14" fill="#182028" />
        <rect x="28" y="8" width="8" height="12" fill="#cfe6f5" />
        {/* Ampoule body */}
        <rect x="16" y="18" width="32" height="38" fill="#182028" />
        <rect x="18" y="20" width="28" height="34" fill={p.dark} />
        {/* Dense bottom fill + rising vapor */}
        <rect x="18" y="34" width="28" height="20" fill={p.mid} />
        <rect x="22" y="24" width="20" height="10" fill={p.mid} opacity="0.6" />
        <rect x="20" y="22" width="4" height="28" fill="#ffffff" opacity="0.55" />
        <rect x="26" y="38" width="12" height="10" fill={p.hi} opacity="0.65" />
      </>
    );
  }

  // 3. ALKALI METALS — Shiny Reactive Metal Chunk Sealed Under Mineral Oil
  if (el.category === 'alkali-metal') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        {/* Corked Lab Jar */}
        <rect x="20" y="6" width="24" height="10" fill="#182028" />
        <rect x="22" y="8" width="20" height="6" fill="#a87032" />
        <rect x="14" y="14" width="36" height="44" fill="#182028" />
        <rect x="16" y="16" width="32" height="40" fill="#2e3d4f" />
        {/* Pale Amber Mineral Oil Fill */}
        <rect x="16" y="24" width="32" height="32" fill="#705a28" />
        <rect x="16" y="24" width="32" height="3" fill="#ffe082" />
        {/* Soft Metallic Alkali Chunk Submerged */}
        <rect x="22" y="34" width="20" height="18" fill="#182028" />
        <rect x="24" y="36" width="16" height="14" fill={p.mid} />
        <rect x="26" y="36" width="8" height="6" fill={p.hi} />
        {/* Tiny reactive micro-bubbles */}
        <rect x="30" y="28" width="3" height="3" fill={p.glow} />
        <rect x="36" y="30" width="2" height="2" fill="#ffffff" />
      </>
    );
  }

  // 4. ALKALINE EARTH METALS — Bright Mineral Prism / Crystalline Bar with Flame-Test Spark
  if (el.category === 'alkaline-earth') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="10" y="46" width="44" height="10" fill="#2c3642" />
        {/* Faceted Mineral Slab */}
        <rect x="14" y="18" width="36" height="32" fill="#182028" />
        <rect x="16" y="20" width="32" height="28" fill={p.dark} />
        <rect x="18" y="22" width="28" height="24" fill={p.mid} />
        <rect x="20" y="24" width="14" height="10" fill={p.hi} />
        <rect x="22" y="26" width="6" height="4" fill="#ffffff" />
        {/* Characteristic Flame-Test Flare above */}
        <rect x="26" y="6" width="12" height="12" fill={p.glow} />
        <rect x="29" y="9" width="6" height="6" fill="#ffffff" />
      </>
    );
  }

  // 5. SUPERHEAVY SYNTHETICS (Z >= 104) — Particle Detector Bubble Chamber Tracks
  if (el.z >= 104) {
    const offset = (el.z - 104) % 4;
    return (
      <>
        <rect width="64" height="64" fill="#121124" />
        {/* Detector Ring Frame */}
        <rect x="6" y="6" width="52" height="52" fill="#182028" />
        <rect x="8" y="8" width="48" height="48" fill="#1a1836" />
        {/* Crosshair */}
        <rect x="8" y="31" width="48" height="2" fill="#2c2a54" />
        <rect x="31" y="8" width="2" height="48" fill="#2c2a54" />
        {/* Particle Decay Tracks unique per Z */}
        <rect x={14 + offset * 2} y="16" width="18" height="3" fill={p.mid} />
        <rect x="30" y={18 + offset * 2} width="3" height="16" fill={p.hi} />
        <rect x="32" y={34 - offset} width="18" height="3" fill="#6ae8fc" />
        <rect x={18 + offset * 3} y="38" width="14" height="3" fill="#ffe066" />
        {/* Central Synthesized Nucleus Flash */}
        <rect x="24" y="24" width="16" height="16" fill={p.dark} />
        <rect x="26" y="26" width="12" height="12" fill={p.mid} />
        <rect x="29" y="29" width="6" height="6" fill="#ffffff" />
      </>
    );
  }

  // 6. ACTINIDES (89–103) — Shielded Pedestal with Glowing Radioactive Core Pellet
  if (el.category === 'actinide') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        {/* Heavy Shielded Base */}
        <rect x="10" y="42" width="44" height="16" fill="#182028" />
        <rect x="12" y="44" width="40" height="12" fill="#526070" />
        <rect x="14" y="46" width="10" height="4" fill="#ffe047" />
        <rect x="40" y="46" width="10" height="4" fill="#ffe047" />
        {/* Glass Containment Dome */}
        <rect x="16" y="10" width="32" height="34" fill="#182028" />
        <rect x="18" y="12" width="28" height="30" fill="#16222c" />
        {/* Radiant Actinide Pellet */}
        <rect x="22" y="18" width="20" height="20" fill={p.dark} />
        <rect x="24" y="20" width="16" height="16" fill={p.mid} />
        <rect x="27" y="23" width="10" height="10" fill={p.hi} />
        <rect x="29" y="25" width="6" height="6" fill="#ffffff" />
        {/* Radiance pips */}
        <rect x="20" y="14" width="3" height="3" fill={p.glow} />
        <rect x="41" y="14" width="3" height="3" fill={p.glow} />
      </>
    );
  }

  // 7. LANTHANIDES (57–71) — Luminescent Rare-Earth Crystal Cluster
  if (el.category === 'lanthanide') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="10" y="46" width="44" height="12" fill="#2a2438" />
        {/* Center Tall Rare-Earth Prism */}
        <rect x="22" y="8" width="20" height="42" fill="#182028" />
        <rect x="24" y="10" width="16" height="38" fill={p.mid} />
        <rect x="26" y="10" width="6" height="38" fill={p.hi} />
        <rect x="28" y="12" width="2" height="22" fill="#ffffff" />
        {/* Flanking Prisms */}
        <rect x="10" y="22" width="14" height="28" fill="#182028" />
        <rect x="12" y="24" width="10" height="24" fill={p.dark} />
        <rect x="14" y="24" width="4" height="24" fill={p.mid} />
        <rect x="40" y="20" width="14" height="30" fill="#182028" />
        <rect x="42" y="22" width="10" height="26" fill={p.dark} />
        <rect x="44" y="22" width="4" height="26" fill={p.hi} />
        {/* Optical Sparkles */}
        <rect x="14" y="12" width="3" height="3" fill={p.glow} />
        <rect x="48" y="10" width="3" height="3" fill="#ffffff" />
      </>
    );
  }

  // 8. METALLOIDS — Crystalline Dendrite / Metallic Shard on Dark Lab Slate
  if (el.category === 'metalloid') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="10" y="46" width="44" height="12" fill="#24303d" />
        <rect x="16" y="14" width="32" height="36" fill="#182028" />
        <rect x="18" y="16" width="28" height="32" fill={p.dark} />
        <rect x="20" y="18" width="24" height="28" fill={p.mid} />
        <rect x="22" y="20" width="10" height="18" fill={p.hi} />
        <rect x="24" y="22" width="4" height="10" fill="#ffffff" />
        <rect x="34" y="28" width="8" height="12" fill={p.glow} />
      </>
    );
  }

  // 9. REACTIVE NONMETALS — Glowing Crystalline Sample in Glass Dish
  if (el.category === 'reactive-nonmetal') {
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="8" y="38" width="48" height="16" fill="#182028" />
        <rect x="10" y="40" width="44" height="12" fill="#46586b" />
        <rect x="16" y="16" width="32" height="28" fill="#182028" />
        <rect x="18" y="18" width="28" height="24" fill={p.mid} />
        <rect x="22" y="20" width="14" height="14" fill={p.hi} />
        <rect x="24" y="22" width="6" height="6" fill="#ffffff" />
      </>
    );
  }

  // 10. TRANSITION & POST-TRANSITION METALS — 3 Crisp Industrial Specimen Shapes by Z % 3
  if (variant === 0) {
    // Machined Metal Ingot Bar
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="8" y="20" width="48" height="28" fill="#182028" />
        <rect x="10" y="22" width="44" height="24" fill={p.dark} />
        <rect x="12" y="22" width="40" height="14" fill={p.mid} />
        <rect x="14" y="24" width="24" height="6" fill={p.hi} />
        <rect x="16" y="24" width="10" height="3" fill="#ffffff" />
        {/* Industrial rivet stamp */}
        <rect x="44" y="38" width="6" height="4" fill={p.glow} />
      </>
    );
  }
  if (variant === 1) {
    // Crystalline Ore Nugget
    return (
      <>
        <rect width="64" height="64" fill={p.bg} />
        <rect x="14" y="14" width="36" height="36" fill="#182028" />
        <rect x="10" y="22" width="44" height="22" fill="#182028" />
        <rect x="16" y="16" width="32" height="32" fill={p.dark} />
        <rect x="12" y="24" width="40" height="18" fill={p.mid} />
        <rect x="18" y="18" width="18" height="14" fill={p.hi} />
        <rect x="20" y="20" width="8" height="6" fill="#ffffff" />
        <rect x="38" y="30" width="8" height="8" fill={p.glow} />
      </>
    );
  }
  // Machined Metallic Hex Cylinder / Gear Billet
  return (
    <>
      <rect width="64" height="64" fill={p.bg} />
      <rect x="16" y="10" width="32" height="44" fill="#182028" />
      <rect x="12" y="16" width="40" height="32" fill="#182028" />
      <rect x="18" y="12" width="28" height="40" fill={p.dark} />
      <rect x="14" y="18" width="36" height="28" fill={p.mid} />
      <rect x="18" y="16" width="12" height="32" fill={p.hi} />
      <rect x="20" y="18" width="5" height="26" fill="#ffffff" />
      <rect x="32" y="26" width="12" height="12" fill={p.dark} />
      <rect x="35" y="29" width="6" height="6" fill={p.glow} />
    </>
  );
}
