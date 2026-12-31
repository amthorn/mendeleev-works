import { useLayoutEffect, useRef, useState } from 'react';
import { CATEGORY_META, ELEMENTS, TOTAL_ELEMENTS } from '../data/elements';
import { PERIOD8_ELEMENTS, TOTAL_PERIOD8_ELEMENTS } from '../data/endgameConfig';
import {
  getDiscoveryBonus,
  getPeriod8DiscoveredCount,
  isEndgameUnlocked,
} from '../engine/gameEngine';
import type { ElementCategory, GameState, Period8Symbol } from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { ElementVialIcon, Period8PixelIcon } from './PixelIcons';

interface PeriodicTableTabProps {
  state: GameState;
  isActive?: boolean;
  onInspectElement: (symbol: string) => void;
  onInspectPeriod8: (symbol: Period8Symbol) => void;
  onOpenPeriod8Lab: () => void;
}

const CATEGORIES = Object.keys(CATEGORY_META) as ElementCategory[];

export function PeriodicTableTab({
  state,
  isActive = true,
  onInspectElement,
  onInspectPeriod8,
  onOpenPeriod8Lab,
}: PeriodicTableTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<ElementCategory | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'collected' | 'missing'>('all');
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const savedScrollLeftRef = useRef<number>(0);

  useLayoutEffect(() => {
    if (isActive && tableScrollRef.current) {
      tableScrollRef.current.scrollLeft = savedScrollLeftRef.current;
    }
  }, [isActive]);

  const discoveredSet = new Set(state.discovered);
  const activeTargets = new Set(state.rigs.map((r) => r.targetSymbol));
  const collectedCount = state.discovered.length;
  const pct = Math.round((collectedCount / TOTAL_ELEMENTS) * 100);
  const nextDiscoveryBonus =
    collectedCount < TOTAL_ELEMENTS ? getDiscoveryBonus(collectedCount) : null;
  const endgameUnlocked = isEndgameUnlocked(state);
  const period8Count = getPeriod8DiscoveredCount(state);
  const period8Set = new Set<Period8Symbol>(state.period8Discovered ?? []);

  return (
    <div className="space-y-3 pb-4">
      {/* Periodic Table Progress Frame */}
      <div className="retro-box p-3">
        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
          <div className="flex items-center gap-2">
            <ElementVialIcon collected className="w-5 h-5" />
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
              PERIODIC TABLE ({collectedCount}/{TOTAL_ELEMENTS})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {nextDiscoveryBonus !== null && (
              <span className="px-2 py-0.5 bg-[#ffe066] border-2 border-[#182028] font-pixel text-[7px] text-[#211604]">
                NEXT NEW: +{formatCash(nextDiscoveryBonus)}
              </span>
            )}
            {endgameUnlocked && (
              <button
                type="button"
                onClick={onOpenPeriod8Lab}
                className="px-2 py-0.5 bg-[#2e1647] border-2 border-[#c78cff] font-pixel text-[7px] text-[#ff9ce6] cursor-pointer"
                title="Open Period 8 Synthesis Lab in Town"
              >
                ⚛ P8: {period8Count}/{TOTAL_PERIOD8_ELEMENTS}
              </button>
            )}
            <span className="font-pixel text-[10px] text-[#1c8a3b]">{pct}%</span>
          </div>
        </div>
        <div className="gauge-track">
          <div className="gauge-fill-green" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm text-[#506070]">
            Scroll sideways • Tap any tile to view rate, sell, or assign a rig
          </span>
          <div className="flex gap-1">
            {(['all', 'collected', 'missing'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-2 py-0.5 border-2 border-[#182028] font-pixel text-[7px] uppercase cursor-pointer ${
                  filterMode === mode
                    ? 'bg-[#2968b8] text-white'
                    : 'bg-[#e7e5d6] text-[#182028]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter Badges */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(active ? null : cat)}
              style={{
                backgroundColor: active ? meta.border : meta.bg,
                borderColor: '#182028',
                color: active ? '#182028' : meta.text,
              }}
              className="px-2 py-0.5 border-2 text-sm leading-tight cursor-pointer shadow-[2px_2px_0_#0d151e] active:translate-y-0.5"
            >
              {active ? '▶ ' : ''}
              {meta.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Full 18-Column Periodic Table */}
      <div
        ref={tableScrollRef}
        onScroll={(e) => {
          savedScrollLeftRef.current = e.currentTarget.scrollLeft;
        }}
        className="retro-screen p-2.5 overflow-x-auto"
      >
        <div
          className="grid gap-1 min-w-[820px]"
          style={{
            gridTemplateColumns: 'repeat(18, minmax(42px, 1fr))',
            gridTemplateRows: 'repeat(7, 52px) 12px repeat(2, 52px)',
          }}
        >
          {/* Period 6 & 7 F-block Link Tiles */}
          <div
            style={{ gridRow: 6, gridColumn: 3 }}
            className="border-2 border-dashed border-[#e574d8]/80 bg-[#2a1a2b] flex flex-col items-center justify-center text-center select-none"
          >
            <span className="font-pixel text-[6px] text-[#e574d8]">57-71</span>
            <span className="text-[11px] text-[#ffd6fa] leading-none">La-Lu</span>
          </div>
          <div
            style={{ gridRow: 7, gridColumn: 3 }}
            className="border-2 border-dashed border-[#ff5c93]/80 bg-[#2e1722] flex flex-col items-center justify-center text-center select-none"
          >
            <span className="font-pixel text-[6px] text-[#ff5c93]">89-103</span>
            <span className="text-[11px] text-[#ffd1e1] leading-none">Ac-Lr</span>
          </div>

          <div
            style={{ gridRow: 9, gridColumn: '1 / span 3' }}
            className="flex items-center justify-end pr-2 font-pixel text-[7px] text-[#e574d8] select-none"
          >
            LANTHANIDES ▶
          </div>
          <div
            style={{ gridRow: 10, gridColumn: '1 / span 3' }}
            className="flex items-center justify-end pr-2 font-pixel text-[7px] text-[#ff5c93] select-none"
          >
            ACTINIDES ▶
          </div>

          {ELEMENTS.map((el) => {
            const meta = CATEGORY_META[el.category];
            const collected = discoveredSet.has(el.symbol);
            const isBeingMined = activeTargets.has(el.symbol);
            const owned = state.inventory[el.symbol] ?? 0;

            const matchesCategory = !selectedCategory || el.category === selectedCategory;
            const matchesFilter =
              filterMode === 'all' ||
              (filterMode === 'collected' && collected) ||
              (filterMode === 'missing' && !collected);
            const isDimmedByFilter = !matchesCategory || !matchesFilter;

            const gridRow = el.row <= 7 ? el.row : el.row + 1;

            return (
              <button
                key={el.z}
                onClick={() => onInspectElement(el.symbol)}
                title={`#${el.z} ${el.name} (${collected ? `Owned: ${owned}` : 'Uncollected'})`}
                style={{
                  gridRow,
                  gridColumn: el.col,
                  backgroundColor: collected ? meta.bg : '#131b26',
                  borderColor: isBeingMined
                    ? '#ffe066'
                    : collected
                    ? meta.border
                    : '#2d3c4f',
                  boxShadow:
                    collected && !isDimmedByFilter
                      ? `inset 0 0 8px ${meta.glow}`
                      : 'none',
                  opacity: isDimmedByFilter ? 0.16 : collected ? 1 : 0.62,
                }}
                className="relative border-2 flex flex-col items-center justify-center p-0.5 cursor-pointer transition-transform hover:scale-105 hover:z-10 active:scale-95"
              >
                <span
                  className="absolute top-0.5 left-1 font-pixel text-[6px] leading-none"
                  style={{ color: collected ? '#e6eef8' : '#586c82' }}
                >
                  {el.z}
                </span>

                {isBeingMined && (
                  <span
                    className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#ffe066] border border-[#182028]"
                    title="Currently targeted by a rig"
                  />
                )}

                <span
                  className="font-pixel text-[10px] leading-none mt-1"
                  style={{ color: collected ? meta.text : '#586c82' }}
                >
                  {el.symbol}
                </span>

                {collected ? (
                  <span className="text-[11px] leading-none mt-1 text-[#f8f7ee] font-retro">
                    {owned > 0 ? formatCount(owned) : '✓'}
                  </span>
                ) : (
                  <span className="text-[10px] leading-none mt-1 text-[#3d4f66] font-retro">
                    ---
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hidden Period 8 — Island of Stability Wing (Unlocks at 118/118!) */}
      {endgameUnlocked && (
        <div className="retro-box bg-[#18142b] text-[#f4f6f0] p-3 border-2 border-[#c78cff] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-pixel text-[9px] sm:text-[10px] text-[#ff9ce6]">
                ⚛ PERIOD 8 — ISLAND OF STABILITY ({period8Count}/{TOTAL_PERIOD8_ELEMENTS})
              </div>
              <div className="text-sm text-[#d4c4f0] leading-snug mt-0.5">
                Tap any speculative superheavy tile (119–126) to inspect precursors and synthesize!
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenPeriod8Lab}
              className="retro-btn retro-btn-gold px-2.5 py-1.5 text-[7px] shrink-0"
            >
              OPEN LAB ▸
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {PERIOD8_ELEMENTS.map((el) => {
              const collected = period8Set.has(el.symbol);
              const owned = state.period8Inventory?.[el.symbol] ?? 0;
              return (
                <button
                  key={el.symbol}
                  type="button"
                  onClick={() => onInspectPeriod8(el.symbol)}
                  title={`#${el.z} ${el.name} (${collected ? `Owned: ${owned}` : 'Unsynthesized'})`}
                  style={{
                    backgroundColor: collected ? el.bgColor : '#120f21',
                    borderColor: collected ? el.borderColor : '#4a3a6b',
                    boxShadow: collected ? `inset 0 0 10px ${el.accentColor}55` : 'none',
                  }}
                  className="relative border-2 p-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform hover:scale-105 active:scale-95"
                >
                  <span className="absolute top-0.5 left-1 font-pixel text-[6px] text-[#d4c4f0]">
                    {el.z}
                  </span>
                  <Period8PixelIcon
                    symbol={el.symbol}
                    discovered={collected}
                    className="w-8 h-8 mt-1.5"
                  />
                  <span
                    className="font-pixel text-[9px] leading-none"
                    style={{ color: collected ? el.accentColor : '#7a689c' }}
                  >
                    {el.symbol}
                  </span>
                  <span className="text-[11px] leading-none text-[#e7dff7] font-retro">
                    {collected ? (owned > 0 ? formatCount(owned) : '✓') : '---'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
