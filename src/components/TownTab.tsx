import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TOTAL_ELEMENTS } from '../data/elements';
import { COMPOUNDS, LANDMARKS } from '../data/foundryConfig';
import { getRankForReputation } from '../data/gameConfig';
import {
  canAffordCost,
  getCompoundCraftCost,
  getCompoundSellPrice,
  getMaxCraftableCompound,
  getRigActiveModules,
  hasLandmark,
} from '../engine/gameEngine';
import type { CompoundId, GameState, LandmarkId } from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { telemetry } from '../utils/telemetry';
import { CostPills } from './CostPills';
import { CompoundPixelIcon, LandmarkPixelIcon } from './PixelIcons';

const SKYLINE_BASE_URL = '/sprites/skyline-base.png?v=px5';
const SKYLINE_LAYERS_URL = '/sprites/skyline-layers.png?v=px5';

// Render order for layered skyline panorama (bridge renders last in the riverfront foreground!)
const SKYLINE_LAYER_ORDER: { id: LandmarkId; sliceIndex: number }[] = [
  { id: 'water_tower', sliceIndex: 0 },
  { id: 'neon_district', sliceIndex: 1 },
  { id: 'optic_spire', sliceIndex: 2 },
  { id: 'battery_bank', sliceIndex: 3 },
  { id: 'cryo_observatory', sliceIndex: 5 },
  { id: 'assay_mint', sliceIndex: 6 },
  { id: 'tokamak_dome', sliceIndex: 7 },
  { id: 'titanium_bridge', sliceIndex: 4 },
];

interface TownTabProps {
  state: GameState;
  sectionFocus?: { section: 'skyline' | 'foundry'; nonce: number } | null;
  onCraftCompound: (compoundId: CompoundId, qty: number) => void;
  onSellCompound: (compoundId: CompoundId, qty: number) => void;
  onBuildLandmark: (landmarkId: LandmarkId) => void;
  onInspectRequirement: (symbol: string) => void;
  onGoToRigs: () => void;
}

export function TownTab({
  state,
  sectionFocus,
  onCraftCompound,
  onSellCompound,
  onBuildLandmark,
  onInspectRequirement,
  onGoToRigs,
}: TownTabProps) {
  const [section, setSection] = useState<'skyline' | 'foundry'>(
    () => sectionFocus?.section ?? 'skyline'
  );
  const [highlightCompound, setHighlightCompound] = useState<CompoundId | null>(null);
  const subScrollRef = useRef<Record<'skyline' | 'foundry', number>>({ skyline: 0, foundry: 0 });
  const pendingSubScrollRef = useRef<number | null>(null);

  useEffect(() => {
    if (sectionFocus) {
      setSection(sectionFocus.section);
    }
  }, [sectionFocus]);

  useLayoutEffect(() => {
    if (pendingSubScrollRef.current === null) return;
    const targetY = pendingSubScrollRef.current;
    pendingSubScrollRef.current = null;
    window.scrollTo(0, targetY);
  }, [section]);

  useEffect(() => {
    if (!highlightCompound) return;
    const t = window.setTimeout(() => setHighlightCompound(null), 2400);
    return () => window.clearTimeout(t);
  }, [highlightCompound]);

  const handleSwitchSection = (nextSection: 'skyline' | 'foundry') => {
    if (nextSection === section) return;
    subScrollRef.current[section] = window.scrollY;
    pendingSubScrollRef.current = subScrollRef.current[nextSection] ?? 0;
    telemetry.logUserAction('town_section_switch', { from: section, to: nextSection }, state);
    setSection(nextSection);
  };

  const handleJumpToCompound = (compoundId: CompoundId) => {
    telemetry.logUserAction('jump_landmark_to_compound', { compoundId }, state);
    setSection('foundry');
    setHighlightCompound(compoundId);
    window.setTimeout(() => {
      document
        .getElementById(`foundry-compound-${compoundId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const builtCount = state.landmarks?.length ?? 0;
  const totalLandmarks = LANDMARKS.length;
  const rank = getRankForReputation(state.stats.reputation);
  const allCollected = state.discovered.length >= TOTAL_ELEMENTS;

  const readyLandmarksCount = LANDMARKS.filter(
    (l) => !hasLandmark(state, l.id) && canAffordCost(state, l.cost)
  ).length;
  const craftableCompoundsCount = COMPOUNDS.filter(
    (c) => getMaxCraftableCompound(state, c.id) > 0
  ).length;

  // Count how many of each compound are currently equipped across all rig module slots
  const equippedCounts: Partial<Record<CompoundId, number>> = {};
  for (const rig of state.rigs) {
    for (const modId of getRigActiveModules(rig)) {
      equippedCounts[modId] = (equippedCounts[modId] ?? 0) + 1;
    }
  }

  return (
    <div className="space-y-3 pb-4">
      {/* Sub-Section Switcher: Town Skyline vs Foundry */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleSwitchSection('skyline')}
          className={`retro-btn py-2.5 px-2 text-[8px] sm:text-[9px] ${
            section === 'skyline' ? 'retro-btn-gold' : 'retro-btn-cream'
          }`}
        >
          <span>SKYLINE ({builtCount}/{totalLandmarks})</span>
          {readyLandmarksCount > 0 && (
            <span className="px-1.5 py-0.5 bg-[#2fd657] text-[#04240d] border border-[#0c4a1c] text-[7px]">
              +{readyLandmarksCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSwitchSection('foundry')}
          className={`retro-btn py-2.5 px-2 text-[8px] sm:text-[9px] ${
            section === 'foundry' ? 'retro-btn-blue' : 'retro-btn-cream'
          }`}
        >
          <span>FOUNDRY</span>
          {craftableCompoundsCount > 0 && (
            <span className="px-1.5 py-0.5 bg-[#ffe066] text-[#211604] border border-[#182028] text-[7px]">
              {craftableCompoundsCount}
            </span>
          )}
        </button>
      </div>

      {/* ==================== CIVIC LANDMARKS & PIXEL-ART TOWN SKYLINE ==================== */}
      {section === 'skyline' && (
        <>
          {/* Live Layered 64-Bit Pixel-Art Town Skyline Diorama */}
          <div className="retro-box p-2.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#182028] pb-2">
              <div className="min-w-0">
                <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
                  MENDELEEV TOWN SKYLINE
                </h2>
                <div className="text-base text-[#506070] leading-tight">
                  Rank: <strong className="text-[#2968b8]">{rank.title}</strong> • Rep:{' '}
                  <strong className="text-[#99610b]">{formatCount(state.stats.reputation)}</strong>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {allCollected && (
                  <span className="px-2 py-0.5 bg-[#2fd657] border-2 border-[#0c4a1c] text-[#04240d] font-pixel text-[7px]">
                    ★ 118/118
                  </span>
                )}
                <span className="px-2 py-0.5 bg-[#182330] border-2 border-[#182028] text-[#ffe066] font-pixel text-[7px]">
                  {builtCount}/{totalLandmarks} BUILT
                </span>
              </div>
            </div>

            {/* Crisp Pixel-Art Panorama Viewport (320x116 native ratio) */}
            <div className="retro-screen relative overflow-hidden p-0">
              <div
                className="relative w-full overflow-hidden select-none"
                style={{ aspectRatio: '320 / 116' }}
              >
                {/* Base twilight town, hills, river & Municipal Works Hall */}
                <img
                  src={SKYLINE_BASE_URL}
                  alt="Mendeleev's Municipal Works Town Skyline"
                  draggable={false}
                  className="absolute inset-0 w-full h-full block"
                  style={{ imageRendering: 'pixelated' }}
                />

                {/* Each constructed Civic Landmark snaps into the town panorama */}
                {SKYLINE_LAYER_ORDER.map(({ id, sliceIndex }) => {
                  if (!hasLandmark(state, id)) return null;
                  return (
                    <div
                      key={id}
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      aria-hidden="true"
                    >
                      <img
                        src={SKYLINE_LAYERS_URL}
                        alt=""
                        draggable={false}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: `${LANDMARKS.length * 100}%`,
                          maxWidth: 'none',
                          display: 'block',
                          imageRendering: 'pixelated',
                          transform: `translateY(${-(sliceIndex * 100) / LANDMARKS.length}%)`,
                        }}
                      />
                    </div>
                  );
                })}

                {/* Top-right skyline overlay badge */}
                <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-[#101822]/85 border border-[#506a85] font-pixel text-[6px] text-[#ffe066]">
                  {builtCount === 0
                    ? 'HAMLET'
                    : builtCount < 3
                    ? 'FOUNDRY TOWN'
                    : builtCount < 6
                    ? 'INDUSTRIAL CITY'
                    : builtCount < 8
                    ? 'TECH METROPOLIS'
                    : '★ GRAND CAPITAL'}
                </div>
              </div>
            </div>

            {/* Active Municipal Perks Summary */}
            <div className="retro-inset p-2">
              <div className="font-pixel text-[7px] text-[#506070] mb-1.5">
                ACTIVE CIVIC PERKS
              </div>
              {builtCount === 0 ? (
                <div className="text-base text-[#506070] leading-snug">
                  Construct landmarks below to transform Mendeleev&apos;s skyline and unlock permanent town-wide bonuses!
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {LANDMARKS.filter((l) => hasLandmark(state, l.id)).map((l) => (
                    <span
                      key={l.id}
                      className="px-2 py-0.5 bg-[#2fd657] border-2 border-[#0c4a1c] text-[#04240d] font-retro text-sm font-bold"
                    >
                      ★ {l.perkLabel}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Civic Landmarks Construction List */}
          <div className="space-y-2.5">
            {LANDMARKS.map((landmark) => {
              const built = hasLandmark(state, landmark.id);
              const affordable = !built && canAffordCost(state, landmark.cost);

              return (
                <div
                  key={landmark.id}
                  className={`retro-box p-3 space-y-2.5 ${
                    built ? 'bg-[#eefaf0]' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-16 h-16 border-2 border-[#182028] bg-[#182330] shrink-0 overflow-hidden shadow-[2px_2px_0_#0d151e]"
                      style={{
                        boxShadow: built
                          ? `0 0 0 2px #2fd657, 2px 2px 0 #0d151e`
                          : '2px 2px 0 #0d151e',
                      }}
                    >
                      <LandmarkPixelIcon id={landmark.id} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] leading-snug">
                          {landmark.name}
                        </h3>
                        {built ? (
                          <span className="px-2 py-0.5 bg-[#2fd657] border-2 border-[#0c4a1c] text-[#04240d] font-pixel text-[7px] shrink-0">
                            ✓ BUILT
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-[#e7e5d6] border border-[#586a7c] text-[#2968b8] font-pixel text-[7px] shrink-0">
                            +{landmark.reputationReward} REP
                          </span>
                        )}
                      </div>

                      <p className="text-base text-[#506070] leading-snug mt-0.5">
                        {landmark.tagline}
                      </p>

                      <div className="mt-1.5 inline-block px-2 py-0.5 bg-[#fff5cc] border-2 border-[#99610b] text-[#4a2f04] text-sm font-bold leading-tight">
                        PERK: {landmark.perkLabel} — {landmark.perkDetail}
                      </div>
                    </div>
                  </div>

                  {!built && (
                    <>
                      <div className="retro-inset p-2 space-y-1.5">
                        <div className="font-pixel text-[7px] text-[#506070]">
                          CONSTRUCTION REQUIREMENTS (TAP TO INSPECT / CRAFT):
                        </div>
                        <CostPills
                          cost={landmark.cost}
                          state={state}
                          onInspectElement={onInspectRequirement}
                          onInspectCompound={handleJumpToCompound}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onBuildLandmark(landmark.id)}
                        disabled={!affordable}
                        className={`retro-btn w-full py-2 text-[9px] ${
                          affordable ? 'retro-btn-green' : 'retro-btn-cream'
                        }`}
                      >
                        {affordable
                          ? `CONSTRUCT ${landmark.name.toUpperCase()}`
                          : 'GATHER ELEMENTS & COMPOUNDS'}
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ==================== COMPOUND & ALLOY FOUNDRY ==================== */}
      {section === 'foundry' && (
        <>
          <div className="retro-box p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#182028] pb-2">
              <div>
                <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
                  COMPOUND &amp; ALLOY FOUNDRY
                </h2>
                <div className="text-base text-[#506070] leading-tight">
                  Smelt raw elements into alloys — sell for markup, equip as Rig Modules, or build Landmarks!
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToRigs}
                className="retro-btn retro-btn-cream px-2.5 py-1.5 text-[7px] shrink-0"
              >
                EQUIP ON RIGS ▸
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#506070]">
              <span>
                Crafted total:{' '}
                <strong className="text-[#182028]">
                  {formatCount(state.stats.compoundsCrafted ?? 0)}
                </strong>
              </span>
              {hasLandmark(state, 'assay_mint') && (
                <span className="px-2 py-0.5 bg-[#fff5cc] border border-[#99610b] text-[#4a2f04] font-pixel text-[7px]">
                  ★ MINT BONUS: +30% SALE VALUE
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {COMPOUNDS.map((comp) => {
              const owned = state.compounds?.[comp.id] ?? 0;
              const equipped = equippedCounts[comp.id] ?? 0;
              const maxCraft = getMaxCraftableCompound(state, comp.id);
              const unitCost = getCompoundCraftCost(comp.id, 1);
              const sellPrice = getCompoundSellPrice(state, comp.id);
              const isHighlighted = highlightCompound === comp.id;

              return (
                <div
                  key={comp.id}
                  id={`foundry-compound-${comp.id}`}
                  className={`retro-box p-3 space-y-2.5 scroll-mt-28 transition-shadow ${
                    isHighlighted ? 'ring-4 ring-[#ffe066]' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 border-2 border-[#182028] bg-[#182330] shrink-0 overflow-hidden shadow-[2px_2px_0_#0d151e]">
                      <CompoundPixelIcon id={comp.id} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-pixel text-[9px] sm:text-[10px] text-[#182028] leading-snug">
                            {comp.name}
                          </h3>
                          <span className="px-1.5 py-0.5 bg-[#182330] text-[#ffe066] border border-[#182028] font-mono text-xs font-bold">
                            {comp.formula}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 bg-[#e7e5d6] border-2 border-[#182028] font-pixel text-[7px] text-[#182028]">
                          STOCK: x{formatCount(owned)}
                        </span>
                      </div>

                      <p className="text-base text-[#506070] leading-snug mt-0.5">
                        {comp.tagline}
                      </p>

                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 bg-[#d8f5de] border border-[#0c4a1c] text-[#04240d] text-sm font-bold">
                          ⚙ RIG MODULE: {comp.moduleEffect.summary}
                        </span>
                        <span className="px-2 py-0.5 bg-[#fff5cc] border border-[#99610b] text-[#4a2f04] text-sm font-bold">
                          SELL: {formatCash(sellPrice)} ea
                        </span>
                        {equipped > 0 && (
                          <span className="px-2 py-0.5 bg-[#dceeff] border border-[#2968b8] text-[#123663] text-sm font-bold">
                            INSTALLED ON {equipped} RIG{equipped === 1 ? '' : 'S'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recipe Ingredients (clickable to Periodic Table!) */}
                  <div className="retro-inset p-2 space-y-1.5">
                    <div className="font-pixel text-[7px] text-[#506070]">
                      RECIPE PER UNIT (TAP ELEMENT TO INSPECT):
                    </div>
                    <CostPills
                      cost={unitCost}
                      state={state}
                      onInspectElement={onInspectRequirement}
                    />
                  </div>

                  {/* Craft & Sell Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCraftCompound(comp.id, 1)}
                        disabled={maxCraft < 1}
                        className={`retro-btn flex-1 py-2 text-[8px] ${
                          maxCraft >= 1 ? 'retro-btn-green' : 'retro-btn-cream'
                        }`}
                      >
                        CRAFT 1
                      </button>
                      <button
                        type="button"
                        onClick={() => onCraftCompound(comp.id, 5)}
                        disabled={maxCraft < 5}
                        className={`retro-btn px-2.5 py-2 text-[8px] ${
                          maxCraft >= 5 ? 'retro-btn-green' : 'retro-btn-cream'
                        }`}
                      >
                        ×5
                      </button>
                      <button
                        type="button"
                        onClick={() => onCraftCompound(comp.id, maxCraft)}
                        disabled={maxCraft < 1}
                        className={`retro-btn px-2.5 py-2 text-[8px] ${
                          maxCraft >= 1 ? 'retro-btn-blue' : 'retro-btn-cream'
                        }`}
                      >
                        MAX ({maxCraft})
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSellCompound(comp.id, 1)}
                        disabled={owned < 1}
                        className="retro-btn retro-btn-gold flex-1 py-2 text-[8px]"
                      >
                        SELL 1
                      </button>
                      <button
                        type="button"
                        onClick={() => onSellCompound(comp.id, 5)}
                        disabled={owned < 5}
                        className="retro-btn retro-btn-gold px-2.5 py-2 text-[8px]"
                      >
                        ×5
                      </button>
                      <button
                        type="button"
                        onClick={() => onSellCompound(comp.id, owned)}
                        disabled={owned < 1}
                        className="retro-btn retro-btn-gold px-2.5 py-2 text-[8px]"
                      >
                        ALL
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
