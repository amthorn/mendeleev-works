import { useState } from 'react';
import {
  MEGA_PROJECTS,
  PERIOD8_BY_SYMBOL,
  PERIOD8_ELEMENTS,
  TOTAL_MEGA_PROJECT_STAGES,
  TOTAL_PERIOD8_ELEMENTS,
  TROPHIES,
} from '../data/endgameConfig';
import {
  canAffordCost,
  canSynthesizePeriod8,
  getAcceleratorCoolingPerSec,
  getAcceleratorHeatGenPerSec,
  getMegaProjectStage,
  getPeriod8DiscoveredCount,
  getTotalMegaProjectStages,
  getTrophyProgress,
  isEndgameUnlocked,
} from '../engine/gameEngine';
import type {
  CompoundId,
  GameState,
  MegaProjectId,
  Period8Symbol,
  TrophyDef,
} from '../types/game';
import { formatCount } from '../utils/format';
import { CostPills } from './CostPills';
import { MegaProjectPixelIcon, Period8PixelIcon, TrophyPixelIcon } from './PixelIcons';

/* ==================== 1. WORLD'S FAIR MULTI-STAGE MEGA-PROJECTS ==================== */

interface MegaProjectsPanelProps {
  state: GameState;
  onBuildStage: (projectId: MegaProjectId) => void;
  onInspectElement: (symbol: string) => void;
  onJumpToCompound: (compoundId: CompoundId) => void;
}

export function MegaProjectsPanel({
  state,
  onBuildStage,
  onInspectElement,
  onJumpToCompound,
}: MegaProjectsPanelProps) {
  const unlocked = isEndgameUnlocked(state);
  const completedStages = getTotalMegaProjectStages(state);

  return (
    <div className="space-y-2.5 pt-2">
      <div className="retro-box bg-[#182330] text-[#f4f6f0] p-3 border-2 border-[#ffe066]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-pixel text-[9px] sm:text-[10px] text-[#ffe066]">
              ✦ WORLD&apos;S FAIR MEGA-PROJECTS
            </div>
            <div className="text-sm text-[#b9cde0] leading-snug mt-0.5">
              4-stage monumental wonders that rise across your pixel-art skyline after 118/118.
            </div>
          </div>
          <span
            className={`px-2 py-0.5 border-2 font-pixel text-[7px] shrink-0 ${
              completedStages >= TOTAL_MEGA_PROJECT_STAGES
                ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                : unlocked
                ? 'bg-[#ffe066] border-[#182028] text-[#211604]'
                : 'bg-[#2a3b4e] border-[#4d647a] text-[#a9bfd4]'
            }`}
          >
            {unlocked
              ? `${completedStages}/${TOTAL_MEGA_PROJECT_STAGES} STAGES`
              : `LOCKED (${state.discovered.length}/118)`}
          </span>
        </div>
      </div>

      {!unlocked ? (
        <div className="retro-box p-3.5 text-center space-y-1.5 bg-[#f2f0e4]">
          <div className="font-pixel text-[8px] text-[#506070]">
            🔒 COLLECT ALL 118 ELEMENTS TO UNLOCK MEGA-PROJECTS
          </div>
          <div className="text-base text-[#506070] leading-snug">
            Construct the <strong>Orbital Space Elevator</strong>,{' '}
            <strong>Mendeleev World&apos;s Fair Pavilion</strong>, and{' '}
            <strong>Planetary Fusion Halo</strong> stage-by-stage across your skyline.
          </div>
        </div>
      ) : (
        MEGA_PROJECTS.map((proj) => {
          const curStage = getMegaProjectStage(state, proj.id);
          const maxStage = proj.stages.length;
          const isComplete = curStage >= maxStage;
          const nextStageDef = !isComplete ? proj.stages[curStage] : null;
          const affordable = nextStageDef ? canAffordCost(state, nextStageDef.cost) : false;

          return (
            <div
              key={proj.id}
              className={`retro-box p-3 space-y-2.5 ${
                isComplete ? 'bg-[#eefaf0]' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-16 h-16 border-2 border-[#182028] bg-[#131d2a] shrink-0 overflow-hidden shadow-[2px_2px_0_#0d151e]"
                  style={{
                    boxShadow: isComplete
                      ? '0 0 0 2px #2fd657, 2px 2px 0 #0d151e'
                      : `0 0 0 2px ${proj.accentColor}, 2px 2px 0 #0d151e`,
                  }}
                >
                  <MegaProjectPixelIcon id={proj.id} className="w-full h-full" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] leading-snug">
                      {proj.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 border-2 font-pixel text-[7px] shrink-0 ${
                        isComplete
                          ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                          : 'bg-[#182330] border-[#182028] text-[#ffe066]'
                      }`}
                    >
                      {isComplete ? '✓ COMPLETE (4/4)' : `STAGE ${curStage}/${maxStage}`}
                    </span>
                  </div>

                  <p className="text-base text-[#506070] leading-snug mt-0.5">
                    {proj.tagline}
                  </p>

                  {/* 4-Stage Visual Progress Pip Bar */}
                  <div className="grid grid-cols-4 gap-1 mt-2">
                    {proj.stages.map((st) => {
                      const done = curStage >= st.stage;
                      const isNext = curStage + 1 === st.stage;
                      return (
                        <div
                          key={st.stage}
                          title={`${st.name} — ${st.perkSummary}`}
                          className={`h-2.5 border border-[#182028] ${
                            done
                              ? 'bg-[#2fd657]'
                              : isNext
                              ? 'bg-[#ffe066]'
                              : 'bg-[#d8d5c5]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-1.5 inline-block px-2 py-0.5 bg-[#fff5cc] border-2 border-[#99610b] text-[#4a2f04] text-sm font-bold leading-tight">
                    {curStage > 0
                      ? `ACTIVE: ${proj.stages[curStage - 1].perkSummary}`
                      : `TRACK: ${proj.perkTrackLabel}`}
                  </div>
                </div>
              </div>

              {nextStageDef && (
                <>
                  <div className="retro-inset p-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-pixel text-[7px] text-[#2968b8]">
                        NEXT: {nextStageDef.name.toUpperCase()}
                      </span>
                      <span className="font-pixel text-[7px] text-[#99610b]">
                        +{nextStageDef.reputationReward} REP • {nextStageDef.perkSummary}
                      </span>
                    </div>
                    <CostPills
                      cost={nextStageDef.cost}
                      state={state}
                      onInspectElement={onInspectElement}
                      onInspectCompound={onJumpToCompound}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onBuildStage(proj.id)}
                    disabled={!affordable}
                    className={`retro-btn w-full py-2 text-[9px] ${
                      affordable ? 'retro-btn-green' : 'retro-btn-cream'
                    }`}
                  >
                    {affordable
                      ? `CONSTRUCT STAGE ${nextStageDef.stage}/${maxStage}: ${nextStageDef.name
                          .replace(/^Stage \d+:\s*/, '')
                          .toUpperCase()}`
                      : `GATHER STAGE ${nextStageDef.stage} MATERIALS`}
                  </button>
                </>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

/* ==================== 2. PERIOD 8: ISLAND OF STABILITY SYNTHESIS LAB ==================== */

interface Period8LabPanelProps {
  state: GameState;
  onSynthesize: (symbol: Period8Symbol) => void;
  onVentCore: () => void;
  onInspectElement: (symbol: string) => void;
  onJumpToCompound: (compoundId: CompoundId) => void;
  onInspectPeriod8: (symbol: Period8Symbol) => void;
}

export function Period8LabPanel({
  state,
  onSynthesize,
  onVentCore,
  onInspectElement,
  onJumpToCompound,
  onInspectPeriod8,
}: Period8LabPanelProps) {
  const unlocked = isEndgameUnlocked(state);
  const discoveredCount = getPeriod8DiscoveredCount(state);
  const resonancePct = discoveredCount * 5;
  const heatGen = getAcceleratorHeatGenPerSec(state);
  const heatCool = getAcceleratorCoolingPerSec(state);

  return (
    <div className="space-y-3">
      {/* Lab Header & Resonance Banner */}
      <div className="retro-box bg-[#18142b] text-[#f4f6f0] p-3 border-2 border-[#c78cff] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#ff9ce6]">
              ⚛ PERIOD 8: ISLAND OF STABILITY
            </h2>
            <div className="text-sm text-[#d4c4f0] leading-snug mt-0.5">
              Synthesize theoretical superheavy elements 119–126 using precursor elements, Foundry alloys, and Cyclotron thermal control.
            </div>
          </div>
          <span
            className={`px-2 py-0.5 border-2 font-pixel text-[8px] shrink-0 ${
              discoveredCount >= TOTAL_PERIOD8_ELEMENTS
                ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                : unlocked
                ? 'bg-[#ff70a6] border-[#182028] text-white'
                : 'bg-[#2e2645] border-[#5d4e85] text-[#c3b5de]'
            }`}
          >
            {discoveredCount}/{TOTAL_PERIOD8_ELEMENTS} SYNTHESIZED
          </span>
        </div>

        <div className="gauge-track !h-3">
          <div
            className="gauge-fill-green"
            style={{ width: `${Math.round((discoveredCount / TOTAL_PERIOD8_ELEMENTS) * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#d4c4f0]">
          <span>
            Resonance Perk:{' '}
            <strong className="text-[#ffe066]">
              +{resonancePct}% Global Speed &amp; Market Cash
            </strong>{' '}
            (+5% per unique Period 8 element)
          </span>
        </div>
      </div>

      {/* Live Cyclotron Thermal Control Strip */}
      {unlocked && (
        <div className="retro-box p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-pixel text-[8px] text-[#182028]">
              CYCLOTRON CORE TEMP: {Math.round(state.acceleratorHeat)}%
              {state.acceleratorOverheated ? ' — OVERHEATED!' : ''}
            </span>
            {state.acceleratorHeat >= 15 && (
              <button
                type="button"
                onClick={onVentCore}
                className={`retro-btn px-2 py-1 text-[7px] ${
                  state.acceleratorOverheated ? 'retro-btn-red' : 'retro-btn-gold'
                }`}
              >
                VENT CORE (-35%)
              </button>
            )}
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
          <div className="text-xs text-[#506070]">
            Heat Gen: <strong className="text-[#cc2936]">{heatGen.toFixed(1)}/s</strong> •
            Cooling: <strong className="text-[#2968b8]">{heatCool.toFixed(1)}/s</strong> • Each
            Period 8 synthesis injects a heat pulse (+18% to +35%).
          </div>
        </div>
      )}

      {!unlocked ? (
        <div className="retro-box p-4 text-center space-y-2 bg-[#f2f0e4]">
          <div className="font-pixel text-[9px] text-[#506070]">
            🔒 UNLOCKS AT 118/118 ELEMENTS ({state.discovered.length}/118)
          </div>
          <p className="text-base text-[#506070] leading-snug">
            Complete the natural Periodic Table to open the hidden 8th row (<strong>119 Uue</strong>{' '}
            through <strong>126 Ubh</strong>) and push physics into the Island of Stability.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {PERIOD8_ELEMENTS.map((el) => {
            const discovered = Boolean(state.period8Discovered?.includes(el.symbol));
            const owned = state.period8Inventory?.[el.symbol] ?? 0;
            const check = canSynthesizePeriod8(state, el.symbol);

            return (
              <div
                key={el.symbol}
                className={`retro-box p-3 space-y-2.5 ${
                  discovered ? 'bg-[#f4f0ff]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectPeriod8(el.symbol)}
                    className="w-16 h-16 border-2 shrink-0 overflow-hidden shadow-[2px_2px_0_#0d151e] cursor-pointer active:translate-y-0.5"
                    style={{
                      borderColor: el.borderColor,
                      backgroundColor: el.bgColor,
                    }}
                    title={`Inspect #${el.z} ${el.name}`}
                  >
                    <Period8PixelIcon
                      symbol={el.symbol}
                      discovered={discovered}
                      className="w-full h-full"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] leading-snug">
                        #{el.z} {el.symbol} — {el.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 border-2 font-pixel text-[7px] shrink-0 ${
                          discovered
                            ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                            : 'bg-[#182330] border-[#182028] text-[#ff9ce6]'
                        }`}
                      >
                        {discovered ? `✓ OWNED: ${formatCount(owned)}` : `+${el.heatPulse}% HEAT`}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-[#7b2cbf] mt-0.5">
                      {el.groupLabel} • +{el.reputationReward} Rep (1st) • +{el.heatPulse}% Core Heat
                    </div>
                    <p className="text-base text-[#506070] leading-snug mt-0.5">
                      {el.tagline}
                    </p>
                  </div>
                </div>

                <div className="retro-inset p-2 space-y-1.5">
                  <div className="font-pixel text-[7px] text-[#506070]">
                    SYNTHESIS REQUIREMENTS:
                  </div>
                  <CostPills
                    cost={el.cost}
                    state={state}
                    onInspectElement={onInspectElement}
                    onInspectCompound={onJumpToCompound}
                  />
                  {el.period8Precursors && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {Object.entries(el.period8Precursors).map(([preSym, req]) => {
                        if (!req) return null;
                        const p8Sym = preSym as Period8Symbol;
                        const preDef = PERIOD8_BY_SYMBOL[p8Sym];
                        const have = state.period8Inventory?.[p8Sym] ?? 0;
                        const met = have >= req;
                        return (
                          <span
                            key={p8Sym}
                            className={`px-2 py-0.5 border-2 text-sm font-bold leading-tight ${
                              met
                                ? 'bg-[#22b84a] border-[#0a4a1a] text-white'
                                : 'bg-[#e03131] border-[#6b0d14] text-white'
                            }`}
                          >
                            {met ? '✓ ' : '✗ '}
                            {preDef?.name ?? p8Sym} ({p8Sym}): {have}/{req}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSynthesize(el.symbol)}
                  disabled={!check.ok}
                  className={`retro-btn w-full py-2 text-[9px] ${
                    check.ok ? 'retro-btn-green' : 'retro-btn-cream'
                  }`}
                >
                  {check.ok
                    ? `⚛ SYNTHESIZE #${el.z} ${el.symbol.toUpperCase()}${
                        discovered ? ' (ANOTHER)' : ''
                      }`
                    : (check.reason ?? 'REQUIREMENTS NOT MET').toUpperCase()}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==================== 3. MUNICIPAL ACCREDITATION / TROPHY HALL ==================== */

interface TrophyHallPanelProps {
  state: GameState;
}

const TROPHY_CATEGORIES: { id: 'all' | TrophyDef['category']; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'collection', label: 'TABLE' },
  { id: 'economy', label: 'ECONOMY' },
  { id: 'engineering', label: 'GRID & FLEET' },
  { id: 'civic', label: 'CIVIC' },
];

export function TrophyHallPanel({ state }: TrophyHallPanelProps) {
  const [catFilter, setCatFilter] = useState<'all' | TrophyDef['category']>('all');

  const items = TROPHIES.map((def) => ({
    def,
    progress: getTrophyProgress(state, def.id),
  }));
  const earnedCount = items.filter((it) => it.progress.unlocked).length;
  const pct = Math.round((earnedCount / TROPHIES.length) * 100);
  const visibleItems =
    catFilter === 'all' ? items : items.filter((it) => it.def.category === catFilter);

  return (
    <div className="space-y-3">
      {/* Trophy Hall Header */}
      <div className="retro-box bg-[#182330] text-[#f4f6f0] p-3 border-2 border-[#ffe066] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#ffe066]">
              🏆 MUNICIPAL ACCREDITATION HALL
            </h2>
            <div className="text-sm text-[#b9cde0] leading-snug mt-0.5">
              Permanent operational mastery medals across economy, grid engineering, fleet upgrades, and Period 8 physics.
            </div>
          </div>
          <span
            className={`px-2 py-0.5 border-2 font-pixel text-[8px] shrink-0 ${
              earnedCount >= TROPHIES.length
                ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d]'
                : 'bg-[#ffe066] border-[#182028] text-[#211604]'
            }`}
          >
            {earnedCount}/{TROPHIES.length} EARNED
          </span>
        </div>

        <div className="gauge-track !h-3">
          <div className="gauge-fill-green" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {TROPHY_CATEGORIES.map((c) => {
          const active = catFilter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                active ? 'bg-[#2968b8] text-white' : 'bg-[#f8f7ee] text-[#182028]'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Accreditation Medal Cards */}
      <div className="space-y-2.5">
        {visibleItems.map(({ def, progress }) => {
          const earned = progress.unlocked;
          return (
            <div
              key={def.id}
              className={`retro-box p-3 flex items-start gap-3 ${
                earned ? 'bg-[#eefaf0]' : ''
              }`}
            >
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 border-2 border-[#182028] bg-[#182330] shrink-0 overflow-hidden shadow-[2px_2px_0_#0d151e]"
                style={{
                  boxShadow: earned
                    ? `0 0 0 2px #2fd657, 2px 2px 0 #0d151e`
                    : '2px 2px 0 #0d151e',
                }}
              >
                <TrophyPixelIcon id={def.id} unlocked={earned} className="w-full h-full" />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] leading-snug">
                    {def.name}
                  </h3>
                  {earned ? (
                    <span className="px-2 py-0.5 bg-[#2fd657] border-2 border-[#0c4a1c] text-[#04240d] font-pixel text-[7px] shrink-0">
                      ✓ ACCREDITED
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 bg-[#e7e5d6] border border-[#586a7c] text-[#2968b8] font-pixel text-[7px] shrink-0">
                      +{def.reputationReward} REP
                    </span>
                  )}
                </div>

                <p className="text-base text-[#506070] leading-snug">{def.description}</p>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className={earned ? 'text-[#1c8a3b]' : 'text-[#2968b8]'}>
                      {progress.statusText}
                    </span>
                    <span className="font-pixel text-[7px] text-[#506070]">
                      {progress.pct}%
                    </span>
                  </div>
                  <div className="gauge-track !h-2.5">
                    <div
                      className={earned ? 'gauge-fill-green' : 'gauge-fill-blue'}
                      style={{ width: `${progress.pct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
