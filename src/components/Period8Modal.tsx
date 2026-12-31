import { PERIOD8_BY_SYMBOL } from '../data/endgameConfig';
import {
  canSynthesizePeriod8,
  getAcceleratorCoolingPerSec,
  getAcceleratorHeatGenPerSec,
} from '../engine/gameEngine';
import type { CompoundId, GameState, Period8Symbol } from '../types/game';
import { formatCount } from '../utils/format';
import { CostPills } from './CostPills';
import { Period8PixelIcon } from './PixelIcons';

interface Period8ModalProps {
  symbol: Period8Symbol;
  state: GameState;
  onClose: () => void;
  onSynthesize: (symbol: Period8Symbol) => void;
  onVentCore: () => void;
  onInspectElement: (symbol: string) => void;
  onInspectCompound: (compoundId: CompoundId) => void;
  onInspectPeriod8: (symbol: Period8Symbol) => void;
}

export function Period8Modal({
  symbol,
  state,
  onClose,
  onSynthesize,
  onVentCore,
  onInspectElement,
  onInspectCompound,
  onInspectPeriod8,
}: Period8ModalProps) {
  const def = PERIOD8_BY_SYMBOL[symbol];
  if (!def) return null;

  const discovered = Boolean(state.period8Discovered?.includes(symbol));
  const owned = state.period8Inventory?.[symbol] ?? 0;
  const check = canSynthesizePeriod8(state, symbol);
  const heatGen = getAcceleratorHeatGenPerSec(state);
  const heatCool = getAcceleratorCoolingPerSec(state);
  const projectedHeat = Math.min(100, Math.round(state.acceleratorHeat + def.heatPulse));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="retro-box w-full max-w-md max-h-[90vh] overflow-y-auto p-3.5 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b-2 border-[#182028] pb-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-16 h-16 border-3 shrink-0 overflow-hidden shadow-[3px_3px_0_#182028]"
              style={{ borderColor: def.borderColor, backgroundColor: def.bgColor }}
            >
              <Period8PixelIcon symbol={symbol} discovered={discovered} className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-pixel text-[8px] px-1.5 py-0.5 bg-[#182330] text-[#ffe066] border border-[#182028]">
                  #{def.z}
                </span>
                <span
                  className="font-pixel text-[11px]"
                  style={{ color: '#182028' }}
                >
                  {def.symbol} — {def.name}
                </span>
              </div>
              <div className="text-sm font-bold text-[#7b2cbf] mt-0.5">
                {def.groupLabel} • Period 8
              </div>
              <div className="text-xs text-[#506070]">
                {discovered
                  ? `Synthesized • Owned: ${formatCount(owned)} • Grants +5% Speed & Cash Resonance`
                  : 'Unsynthesized • First discovery grants +5% Speed & Cash Resonance'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="retro-btn retro-btn-cream px-2 py-1 text-[8px] shrink-0"
            aria-label="Close Period 8 detail"
          >
            ✕
          </button>
        </div>

        {/* Lore & Theoretical Physics Note */}
        <div className="retro-inset p-2.5 space-y-1">
          <p className="text-base text-[#182028] leading-snug">{def.tagline}</p>
          <p className="text-sm text-[#506070] leading-snug italic">{def.physicsNote}</p>
        </div>

        {/* Cyclotron Thermal Status */}
        <div className="retro-inset p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-pixel text-[7px] text-[#506070]">
              SYNTHESIS HEAT PULSE: +{def.heatPulse}% CORE HEAT
            </span>
            <span
              className={`font-pixel text-[7px] ${
                state.acceleratorOverheated
                  ? 'text-[#cc2936]'
                  : projectedHeat >= 100
                  ? 'text-[#c98718]'
                  : 'text-[#1c8a3b]'
              }`}
            >
              CORE {Math.round(state.acceleratorHeat)}% → {projectedHeat}%
            </span>
          </div>
          <div className="gauge-track !h-3">
            <div
              className={
                state.acceleratorOverheated || state.acceleratorHeat >= 85
                  ? 'gauge-fill-red'
                  : state.acceleratorHeat >= 50
                  ? 'gauge-fill-yellow'
                  : 'gauge-fill-green'
              }
              style={{ width: `${Math.round(state.acceleratorHeat)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#506070]">
            <span>
              Heat {heatGen.toFixed(1)}/s • Cool {heatCool.toFixed(1)}/s
            </span>
            {state.acceleratorHeat >= 15 && (
              <button
                type="button"
                onClick={onVentCore}
                className={`retro-btn px-2 py-0.5 text-[7px] ${
                  state.acceleratorOverheated ? 'retro-btn-red' : 'retro-btn-gold'
                }`}
              >
                VENT CORE (-35%)
              </button>
            )}
          </div>
        </div>

        {/* Precursor Requirements */}
        <div className="retro-inset p-2.5 space-y-2">
          <div className="font-pixel text-[7px] text-[#506070]">
            SYNTHESIS PRECURSORS (TAP TO INSPECT / CRAFT):
          </div>
          <CostPills
            cost={def.cost}
            state={state}
            onInspectElement={(sym) => {
              onClose();
              onInspectElement(sym);
            }}
            onInspectCompound={(cid) => {
              onClose();
              onInspectCompound(cid);
            }}
          />

          {def.period8Precursors && (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-dashed border-[#9aa7b8]">
              {Object.entries(def.period8Precursors).map(([preSym, req]) => {
                if (!req) return null;
                const p8Sym = preSym as Period8Symbol;
                const preDef = PERIOD8_BY_SYMBOL[p8Sym];
                const have = state.period8Inventory?.[p8Sym] ?? 0;
                const met = have >= req;
                return (
                  <button
                    key={p8Sym}
                    type="button"
                    onClick={() => onInspectPeriod8(p8Sym)}
                    className={`px-2 py-1 border-2 text-sm font-bold leading-tight cursor-pointer ${
                      met
                        ? 'bg-[#22b84a] border-[#0a4a1a] text-white'
                        : 'bg-[#e03131] border-[#6b0d14] text-white'
                    }`}
                  >
                    {met ? '✓ ' : '✗ '}
                    {preDef?.name ?? p8Sym} ({p8Sym}): {have}/{req}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Synthesize CTA */}
        <button
          type="button"
          onClick={() => onSynthesize(symbol)}
          disabled={!check.ok}
          className={`retro-btn w-full py-2.5 text-[9px] ${
            check.ok ? 'retro-btn-green' : 'retro-btn-cream'
          }`}
        >
          {check.ok
            ? `⚛ SYNTHESIZE #${def.z} ${def.symbol.toUpperCase()} (+${def.reputationReward} REP)`
            : (check.reason ?? 'REQUIREMENTS NOT MET').toUpperCase()}
        </button>
      </div>
    </div>
  );
}
