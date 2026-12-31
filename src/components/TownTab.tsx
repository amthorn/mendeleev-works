import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ELEMENT_BY_SYMBOL } from '../data/elements';
import {
  MEGA_PROJECTS,
  PERIOD8_ELEMENTS,
  TOTAL_MEGA_PROJECT_STAGES,
  TOTAL_PERIOD8_ELEMENTS,
  TROPHIES,
} from '../data/endgameConfig';
import { COMPOUNDS, LANDMARKS } from '../data/foundryConfig';
import { SITE_BY_ID, getRankForReputation } from '../data/gameConfig';
import {
  canAffordCost,
  canSynthesizePeriod8,
  getCompoundCraftCost,
  getCompoundSellPrice,
  getElementMarketPrice,
  getElementMiningRatePerMin,
  getMaxCraftableCompound,
  getMegaProjectStage,
  getPeriod8DiscoveredCount,
  getRigActiveModules,
  getRigModuleSlotCount,
  getRigModules,
  getRigPowerMW,
  getTotalMegaProjectStages,
  hasLandmark,
  isAcceleratorSite,
  isEndgameUnlocked,
} from '../engine/gameEngine';
import type {
  CompoundDef,
  CompoundId,
  GameState,
  LandmarkId,
  MegaProjectId,
  OwnedRig,
  Period8Symbol,
} from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { telemetry } from '../utils/telemetry';
import { CostPills } from './CostPills';
import { BoltIcon, CompoundPixelIcon, LandmarkPixelIcon } from './PixelIcons';
import { MegaProjectsPanel, Period8LabPanel, TrophyHallPanel } from './TownEndgamePanels';

export type TownSectionId = 'skyline' | 'foundry' | 'period8' | 'trophies';

const SKYLINE_BASE_URL = '/sprites/skyline-base.png?v=px5';
const SKYLINE_LAYERS_URL = '/sprites/skyline-layers.png?v=px5';
const SKYLINE_MEGAPROJECTS_URL = '/sprites/skyline-megaprojects.png?v=px1';
const TOTAL_MP_SKYLINE_SLICES = 12; // 3 Mega-Projects x 4 stages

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

const SKYLINE_MEGAPROJECT_BASE_SLICE: { id: MegaProjectId; baseSlice: number }[] = [
  { id: 'orbital_elevator', baseSlice: 0 },
  { id: 'grand_museum', baseSlice: 4 },
  { id: 'fusion_ring', baseSlice: 8 },
];

interface TownTabProps {
  state: GameState;
  sectionFocus?: {
    section: TownSectionId;
    compoundId?: CompoundId;
    nonce: number;
  } | null;
  onCraftCompound: (compoundId: CompoundId, qty: number) => void;
  onSellCompound: (compoundId: CompoundId, qty: number) => void;
  onEquipRigModule: (
    rigId: string,
    slotIndex: number,
    moduleId: CompoundId | null,
    source?: 'rig_drawer' | 'foundry_quick_equip' | 'foundry_picker'
  ) => void;
  onBuildLandmark: (landmarkId: LandmarkId) => void;
  onBuildMegaProjectStage: (projectId: MegaProjectId) => void;
  onSynthesizePeriod8: (symbol: Period8Symbol) => void;
  onVentCore: () => void;
  onInspectPeriod8: (symbol: Period8Symbol) => void;
  onInspectRequirement: (symbol: string) => void;
  onGoToRigs: () => void;
}

export function TownTab({
  state,
  sectionFocus,
  onCraftCompound,
  onSellCompound,
  onEquipRigModule,
  onBuildLandmark,
  onBuildMegaProjectStage,
  onSynthesizePeriod8,
  onVentCore,
  onInspectPeriod8,
  onInspectRequirement,
  onGoToRigs,
}: TownTabProps) {
  const [section, setSection] = useState<TownSectionId>(
    () => sectionFocus?.section ?? 'skyline'
  );
  const [highlightCompound, setHighlightCompound] = useState<CompoundId | null>(null);
  const [openEquipCompound, setOpenEquipCompound] = useState<CompoundId | null>(null);
  const subScrollRef = useRef<Record<TownSectionId, number>>({
    skyline: 0,
    foundry: 0,
    period8: 0,
    trophies: 0,
  });
  const pendingSubScrollRef = useRef<number | null>(null);

  useEffect(() => {
    if (!sectionFocus) return;
    setSection(sectionFocus.section);
    if (sectionFocus.compoundId) {
      const targetId = sectionFocus.compoundId;
      setHighlightCompound(targetId);
      const t = window.setTimeout(() => {
        document
          .getElementById(`foundry-compound-${targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return () => window.clearTimeout(t);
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

  const handleSwitchSection = (nextSection: TownSectionId) => {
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
  const megaStagesCount = getTotalMegaProjectStages(state);
  const period8Count = getPeriod8DiscoveredCount(state);
  const trophiesCount = state.trophies?.length ?? 0;
  const rank = getRankForReputation(state.stats.reputation);
  const allCollected = isEndgameUnlocked(state);

  const readyLandmarksCount = LANDMARKS.filter(
    (l) => !hasLandmark(state, l.id) && canAffordCost(state, l.cost)
  ).length;
  const readyMegaCount = allCollected
    ? MEGA_PROJECTS.filter((p) => {
        const st = getMegaProjectStage(state, p.id);
        return st < p.stages.length && canAffordCost(state, p.stages[st].cost);
      }).length
    : 0;
  const readySkylineTotal = readyLandmarksCount + readyMegaCount;
  const readyPeriod8Count = allCollected
    ? PERIOD8_ELEMENTS.filter((el) => canSynthesizePeriod8(state, el.symbol).ok).length
    : 0;
  const craftableCompoundsCount = COMPOUNDS.filter(
    (c) => getMaxCraftableCompound(state, c.id) > 0
  ).length;

  // Count how many of each compound are currently equipped across all rig module slots,
  // and collect rigs that still have at least one open Foundry slot for 1-tap Quick-Equip.
  const equippedCounts: Partial<Record<CompoundId, number>> = {};
  const emptySlotRigs: {
    rig: OwnedRig;
    firstEmptySlot: number;
    usedSlots: number;
    totalSlots: number;
    powerMW: number;
    ratePerMin: number;
    cashPerMin: number;
    isAccel: boolean;
  }[] = [];

  for (const rig of state.rigs) {
    const activeMods = getRigActiveModules(rig);
    for (const modId of activeMods) {
      equippedCounts[modId] = (equippedCounts[modId] ?? 0) + 1;
    }
    const slots = getRigModules(rig);
    const firstEmptySlot = slots.findIndex((s) => s === null);
    if (firstEmptySlot !== -1) {
      const powerMW = getRigPowerMW(state, rig);
      const ratePerMin = getElementMiningRatePerMin(
        state,
        rig.siteId,
        rig.level,
        rig.targetSymbol,
        activeMods
      );
      const price = getElementMarketPrice(state, rig.targetSymbol);
      emptySlotRigs.push({
        rig,
        firstEmptySlot,
        usedSlots: activeMods.length,
        totalSlots: getRigModuleSlotCount(rig.level),
        powerMW,
        ratePerMin,
        cashPerMin: ratePerMin * price,
        isAccel: isAcceleratorSite(rig.siteId),
      });
    }
  }

  const totalEmptySlots = emptySlotRigs.reduce(
    (sum, item) => sum + (item.totalSlots - item.usedSlots),
    0
  );

  const getRankedEmptyRigsForCompound = (comp: CompoundDef) => {
    const eff = comp.moduleEffect;
    return [...emptySlotRigs].sort((a, b) => {
      if (eff.heatReduction) {
        if (a.isAccel !== b.isAccel) return a.isAccel ? -1 : 1;
        return b.powerMW - a.powerMW || b.cashPerMin - a.cashPerMin;
      }
      if (eff.powerSavings && !eff.speedBonus) {
        return b.powerMW - a.powerMW || b.cashPerMin - a.cashPerMin;
      }
      if (eff.autoSellBonus) {
        const aAuto = a.rig.autoSell ? 1 : 0;
        const bAuto = b.rig.autoSell ? 1 : 0;
        if (aAuto !== bAuto) return bAuto - aAuto;
        return b.cashPerMin - a.cashPerMin;
      }
      if (eff.powerSavings) {
        return b.powerMW * 3 + b.cashPerMin - (a.powerMW * 3 + a.cashPerMin);
      }
      return b.cashPerMin - a.cashPerMin || b.ratePerMin - a.ratePerMin;
    });
  };

  return (
    <div className="space-y-3 pb-4">
      {/* 4-Way Town Sub-Section Switcher */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => handleSwitchSection('skyline')}
          className={`retro-btn py-2 px-2 text-[8px] sm:text-[9px] ${
            section === 'skyline' ? 'retro-btn-gold' : 'retro-btn-cream'
          }`}
        >
          <span>SKYLINE ({builtCount}/{totalLandmarks})</span>
          {readySkylineTotal > 0 && (
            <span className="px-1.5 py-0.5 bg-[#2fd657] text-[#04240d] border border-[#0c4a1c] text-[7px]">
              +{readySkylineTotal}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSwitchSection('foundry')}
          className={`retro-btn py-2 px-2 text-[8px] sm:text-[9px] ${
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

        <button
          type="button"
          onClick={() => handleSwitchSection('period8')}
          className={`retro-btn py-2 px-2 text-[8px] sm:text-[9px] ${
            section === 'period8' ? 'retro-btn-blue' : 'retro-btn-cream'
          }`}
        >
          <span>
            {allCollected ? `⚛ PERIOD 8 (${period8Count}/${TOTAL_PERIOD8_ELEMENTS})` : '🔒 PERIOD 8'}
          </span>
          {readyPeriod8Count > 0 && (
            <span className="px-1.5 py-0.5 bg-[#ff70a6] text-white border border-[#182028] text-[7px]">
              +{readyPeriod8Count}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSwitchSection('trophies')}
          className={`retro-btn py-2 px-2 text-[8px] sm:text-[9px] ${
            section === 'trophies' ? 'retro-btn-green' : 'retro-btn-cream'
          }`}
        >
          <span>🏆 TROPHIES ({trophiesCount}/{TROPHIES.length})</span>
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
                  {builtCount}/{totalLandmarks}
                  {megaStagesCount > 0 ? ` • ✦${megaStagesCount}/${TOTAL_MEGA_PROJECT_STAGES}` : ' BUILT'}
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

                {/* Multi-Stage World's Fair Mega-Project Overlays */}
                {SKYLINE_MEGAPROJECT_BASE_SLICE.map(({ id, baseSlice }) => {
                  const stage = getMegaProjectStage(state, id);
                  if (stage <= 0) return null;
                  const sliceIndex = baseSlice + (stage - 1);
                  return (
                    <div
                      key={`mp-${id}`}
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      aria-hidden="true"
                    >
                      <img
                        src={SKYLINE_MEGAPROJECTS_URL}
                        alt=""
                        draggable={false}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: `${TOTAL_MP_SKYLINE_SLICES * 100}%`,
                          maxWidth: 'none',
                          display: 'block',
                          imageRendering: 'pixelated',
                          transform: `translateY(${-(sliceIndex * 100) / TOTAL_MP_SKYLINE_SLICES}%)`,
                        }}
                      />
                    </div>
                  );
                })}

                {/* Top-right skyline overlay badge */}
                <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-[#101822]/85 border border-[#506a85] font-pixel text-[6px] text-[#ffe066]">
                  {megaStagesCount >= TOTAL_MEGA_PROJECT_STAGES
                    ? "✦ WORLD'S FAIR METROPOLIS"
                    : megaStagesCount > 0
                    ? "✦ WORLD'S FAIR CAPITAL"
                    : builtCount === 0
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
              {builtCount === 0 && megaStagesCount === 0 && period8Count === 0 ? (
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
                  {MEGA_PROJECTS.map((proj) => {
                    const st = getMegaProjectStage(state, proj.id);
                    if (st <= 0) return null;
                    return (
                      <span
                        key={proj.id}
                        className="px-2 py-0.5 bg-[#ffe066] border-2 border-[#99610b] text-[#211604] font-retro text-sm font-bold"
                      >
                        ✦ {proj.stages[st - 1].perkSummary}
                      </span>
                    );
                  })}
                  {period8Count > 0 && (
                    <span className="px-2 py-0.5 bg-[#e6ccff] border-2 border-[#7b2cbf] text-[#2e1052] font-retro text-sm font-bold">
                      ⚛ P8 Resonance: +{period8Count * 5}% Speed &amp; Cash
                    </span>
                  )}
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

          {/* Multi-Stage World's Fair Mega-Projects (Post-118 Skyline Wonders) */}
          <MegaProjectsPanel
            state={state}
            onBuildStage={onBuildMegaProjectStage}
            onInspectElement={onInspectRequirement}
            onJumpToCompound={handleJumpToCompound}
          />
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
                </strong>{' '}
                • Empty rig slots:{' '}
                <strong className="text-[#2968b8]">{totalEmptySlots}</strong>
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
              const equipPickerOpen = openEquipCompound === comp.id;
              const rankedTargets =
                owned > 0 && emptySlotRigs.length > 0
                  ? getRankedEmptyRigsForCompound(comp)
                  : [];
              const bestTarget = rankedTargets[0] ?? null;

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

                  {/* 1-Tap Quick-Equip Controls (directly from Foundry!) */}
                  {owned > 0 && (
                    <div className="pt-1.5 border-t-2 border-dashed border-[#9aa7b8] space-y-2">
                      {bestTarget ? (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onEquipRigModule(
                                bestTarget.rig.id,
                                bestTarget.firstEmptySlot,
                                comp.id,
                                'foundry_quick_equip'
                              )
                            }
                            title={`Installs into ${SITE_BY_ID[bestTarget.rig.siteId].shortName} #${bestTarget.rig.rigNumber} (${bestTarget.rig.targetSymbol})`}
                            className="retro-btn retro-btn-blue flex-1 py-2 px-2 text-[7px] sm:text-[8px]"
                          >
                            ⚡ QUICK-EQUIP → {bestTarget.rig.targetSymbol}{' '}
                            {SITE_BY_ID[bestTarget.rig.siteId].shortName.toUpperCase()} #
                            {bestTarget.rig.rigNumber}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenEquipCompound(equipPickerOpen ? null : comp.id)
                            }
                            className="retro-btn retro-btn-cream px-2.5 py-2 text-[7px] sm:text-[8px] shrink-0"
                          >
                            {equipPickerOpen
                              ? 'HIDE ▲'
                              : `PICK RIG (${rankedTargets.length}) ▾`}
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-[#506070]">
                          All unlocked Foundry slots across your rigs are full — level rigs to
                          Lv.3 / Lv.5 to unlock more slots.
                        </div>
                      )}

                      {equipPickerOpen && rankedTargets.length > 0 && (
                        <div className="retro-screen p-2 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#a8c0d8]">
                            <span className="font-pixel text-[7px] text-[#ffe066]">
                              TOP RIGS WITH OPEN SLOTS ({rankedTargets.length})
                            </span>
                            <span>Tap INSTALL to equip</span>
                          </div>
                          <div className="max-h-52 overflow-y-auto space-y-1 pr-0.5">
                            {rankedTargets.slice(0, 25).map((item) => {
                              const el = ELEMENT_BY_SYMBOL[item.rig.targetSymbol];
                              const site = SITE_BY_ID[item.rig.siteId];
                              return (
                                <div
                                  key={item.rig.id}
                                  className="px-2 py-1.5 bg-[#1f2f40] border border-[#3a526c] flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0 leading-tight">
                                    <div className="font-pixel text-[7px] text-[#f4f6f0] truncate">
                                      {item.rig.targetSymbol} ({el?.name ?? item.rig.targetSymbol}) •{' '}
                                      {site.shortName} #{item.rig.rigNumber}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#a8c2dc] mt-0.5">
                                      <span>Lv.{item.rig.level}</span>
                                      <span className="text-[#ffe066]">
                                        Slots {item.usedSlots}/{item.totalSlots}
                                      </span>
                                      <span className="inline-flex items-center gap-0.5">
                                        <BoltIcon className="w-3 h-3 shrink-0" />
                                        {item.powerMW} MW
                                      </span>
                                      <span className="text-[#62e37d]">
                                        {item.ratePerMin >= 10
                                          ? `${item.ratePerMin.toFixed(1)}/m`
                                          : `${item.ratePerMin.toFixed(2)}/m`}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onEquipRigModule(
                                        item.rig.id,
                                        item.firstEmptySlot,
                                        comp.id,
                                        'foundry_picker'
                                      )
                                    }
                                    className="retro-btn retro-btn-green px-2 py-1 text-[7px] shrink-0"
                                  >
                                    INSTALL
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ==================== PERIOD 8: ISLAND OF STABILITY LAB ==================== */}
      {section === 'period8' && (
        <Period8LabPanel
          state={state}
          onSynthesize={onSynthesizePeriod8}
          onVentCore={onVentCore}
          onInspectElement={onInspectRequirement}
          onJumpToCompound={handleJumpToCompound}
          onInspectPeriod8={onInspectPeriod8}
        />
      )}

      {/* ==================== MUNICIPAL ACCREDITATION / TROPHY HALL ==================== */}
      {section === 'trophies' && <TrophyHallPanel state={state} />}
    </div>
  );
}
