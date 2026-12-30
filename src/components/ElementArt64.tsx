import { ELEMENT_BY_SYMBOL } from '../data/elements';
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

const EL_COLS = 12;
const EL_ROWS = 10;
const EL_SHEET_URL = '/sprites/elements-sheet.png?v=px2';

/**
 * Renders crisp 64x64 pixel-art specimen artwork for any of the 118 elements
 * from elements-sheet.png (ordered by atomic number z = 1..118).
 */
export function ElementArt64({
  symbol,
  discovered,
  className = 'w-20 h-20',
}: ElementArt64Props) {
  const el = ELEMENT_BY_SYMBOL[symbol];
  if (!el) return null;

  const idx = Math.max(0, Math.min(117, el.z - 1));
  const col = idx % EL_COLS;
  const row = Math.floor(idx / EL_COLS);

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      <img
        src={EL_SHEET_URL}
        alt=""
        draggable={false}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${EL_COLS * 100}%`,
          height: `${EL_ROWS * 100}%`,
          maxWidth: 'none',
          display: 'block',
          imageRendering: 'pixelated',
          transform: `translate(${-(col * 100) / EL_COLS}%, ${-(row * 100) / EL_ROWS}%)`,
          filter: discovered
            ? undefined
            : 'brightness(0.24) saturate(0.25) contrast(1.35)',
        }}
      />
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
