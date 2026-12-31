import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CompletionCelebration } from './components/CompletionCelebration';
import { ElementModal } from './components/ElementModal';
import { MarketTab } from './components/MarketTab';
import { MenuTab } from './components/MenuTab';
import { OfflineModal } from './components/OfflineModal';
import { Period8Modal } from './components/Period8Modal';
import { PeriodicTableTab } from './components/PeriodicTableTab';
import {
  BoltIcon,
  CoinIcon,
  ElementVialIcon,
  SoundIcon,
  TabMarketIcon,
  TabMenuIcon,
  TabRigsIcon,
  TabShopIcon,
  TabTableIcon,
  TabTownIcon,
} from './components/PixelIcons';
import { TownTab, type TownSectionId } from './components/TownTab';
import { WorksTab } from './components/WorksTab';
import { ELEMENT_BY_SYMBOL, TOTAL_ELEMENTS } from './data/elements';
import {
  MEGA_PROJECTS,
  MEGA_PROJECT_BY_ID,
  PERIOD8_BY_SYMBOL,
  PERIOD8_ELEMENTS,
  TOTAL_PERIOD8_ELEMENTS,
  TROPHY_BY_ID,
} from './data/endgameConfig';
import { COMPOUND_BY_ID, LANDMARKS, LANDMARK_BY_ID } from './data/foundryConfig';
import { SITES, SITE_BY_ID, UPGRADES, UPGRADE_BY_ID } from './data/gameConfig';
import {
  SAVE_STORAGE_KEY,
  boostRig,
  buildLandmark,
  buildMegaProjectStage,
  buyNewRig,
  calculateOfflineProgress,
  canAffordCost,
  canCompleteContract,
  canSynthesizePeriod8,
  completeContract,
  craftCompound,
  createInitialState,
  equipRigModule,
  evaluateTrophies,
  getEffectiveBuyRigCost,
  getMaxPowerMW,
  getMegaProjectStage,
  getRigLevelHeatFactor,
  getRigLevelPowerFactor,
  getRigModuleSlotCount,
  getRigsBySite,
  getUsedPowerMW,
  hasLandmark,
  isAcceleratorSite,
  isAcceleratorThermalSweetSpot,
  levelUpRig,
  loadGameState,
  markCompletionCelebrated,
  mergeOfflineReports,
  parseAndValidateSave,
  purchaseUpgrade,
  saveGameState,
  sellCompound,
  sellElement,
  sellRig,
  setRigAutoSellThreshold,
  stepGame,
  synthesizePeriod8Element,
  toggleRigAutoSell,
  ventAcceleratorCore,
} from './engine/gameEngine';
import type {
  CompoundId,
  GameState,
  LandmarkId,
  MegaProjectId,
  OfflineReport,
  Period8Symbol,
  SiteId,
  TabId,
  ToastNotice,
  TrophyId,
  UpgradeId,
} from './types/game';
import { retroAudio } from './utils/audio';
import { formatCash } from './utils/format';
import { telemetry } from './utils/telemetry';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type TabScrollMode = 'restore' | 'top' | 'focus';

const TabPane = memo(
  function TabPane({ active, children }: { active: boolean; children: React.ReactNode }) {
    return (
      <div className={active ? undefined : 'hidden'} aria-hidden={!active}>
        {children}
      </div>
    );
  },
  (prev, next) => !prev.active && !next.active
);

export function App() {
  const initialLoadRef = useRef<{ state: GameState; offlineReport: OfflineReport | null } | null>(
    null
  );
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadGameState();
  }

  const [state, setState] = useState<GameState>(initialLoadRef.current.state);
  const [offlineReport, setOfflineReport] = useState<OfflineReport | null>(
    initialLoadRef.current.offlineReport
  );
  const [activeTab, setActiveTab] = useState<TabId>('rigs');
  const [visitedTabs, setVisitedTabs] = useState<Partial<Record<TabId, true>>>({ rigs: true });
  const [saveResetNonce, setSaveResetNonce] = useState<number>(0);
  const [townSectionFocus, setTownSectionFocus] = useState<{
    section: TownSectionId;
    compoundId?: CompoundId;
    nonce: number;
  } | null>(null);
  const [celebrationPhase, setCelebrationPhase] = useState<'fireworks' | 'modal' | null>(null);
  const [celebrationRunId, setCelebrationRunId] = useState<number>(0);
  const [shopFocus, setShopFocus] = useState<{ siteId: SiteId; symbol: string; nonce: number } | null>(
    null
  );
  const [rigFocus, setRigFocus] = useState<{ rigId: string; siteId: SiteId; nonce: number } | null>(
    null
  );
  const [inspectedSymbol, setInspectedSymbol] = useState<string | null>(null);
  const [selectedPeriod8Symbol, setSelectedPeriod8Symbol] = useState<Period8Symbol | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const activeTabRef = useRef<TabId>(activeTab);
  activeTabRef.current = activeTab;
  const lastWorksModeRef = useRef<'rigs' | 'shop'>('rigs');
  if (activeTab === 'rigs' || activeTab === 'shop') {
    lastWorksModeRef.current = activeTab;
  }
  const scrollPositionsRef = useRef<Partial<Record<TabId, number>>>({});
  const pendingScrollModeRef = useRef<TabScrollMode | null>(null);
  const tabEnteredAtRef = useRef<number>(Date.now());
  const sweetSpotSecRef = useRef<number>(0);
  const prevOverheatedRef = useRef<boolean>(initialLoadRef.current.state.acceleratorOverheated);
  const overheatStartedAtRef = useRef<number | null>(
    initialLoadRef.current.state.acceleratorOverheated ? Date.now() : null
  );
  const prevPowerOverloadRef = useRef<boolean>(
    getUsedPowerMW(initialLoadRef.current.state) > getMaxPowerMW(initialLoadRef.current.state)
  );
  const overloadStartedAtRef = useRef<number | null>(
    prevPowerOverloadRef.current ? Date.now() : null
  );

  const switchTab = useCallback((nextTab: TabId, scrollMode: TabScrollMode = 'restore') => {
    const prevTab = activeTabRef.current;
    if (nextTab === prevTab) {
      if (scrollMode === 'top') {
        scrollPositionsRef.current[nextTab] = 0;
        window.scrollTo(0, 0);
      }
      return;
    }
    const now = Date.now();
    const dwellMs = Math.max(0, now - tabEnteredAtRef.current);
    tabEnteredAtRef.current = now;
    telemetry.logUserAction(
      'tab_switch',
      { from: prevTab, to: nextTab, dwellMs },
      stateRef.current
    );
    scrollPositionsRef.current[prevTab] = window.scrollY;
    pendingScrollModeRef.current = scrollMode;
    setVisitedTabs((prev) => (prev[nextTab] ? prev : { ...prev, [nextTab]: true }));
    setActiveTab(nextTab);
  }, []);

  useLayoutEffect(() => {
    const mode = pendingScrollModeRef.current;
    pendingScrollModeRef.current = null;
    if (mode === null || mode === 'focus') return;

    const targetY = mode === 'top' ? 0 : (scrollPositionsRef.current[activeTab] ?? 0);
    window.scrollTo(0, targetY);

    // Defensive fallback in case mobile Safari clamps scroll before layout finishes settling
    const appliedY = window.scrollY;
    if (Math.abs(appliedY - targetY) > 2) {
      const rafId = window.requestAnimationFrame(() => {
        if (window.scrollY === appliedY) {
          window.scrollTo(0, targetY);
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [activeTab]);

  // Initialize Cloud Logging telemetry client, session_start log, and 60s progression heartbeat
  useEffect(() => {
    const cleanup = telemetry.init(() => stateRef.current);
    const initialOffline = initialLoadRef.current?.offlineReport;
    telemetry.logLifecycle(
      'session_start',
      {
        hadOfflineReport: Boolean(initialOffline),
        offlineElapsedSec: initialOffline?.elapsedSec ?? 0,
      },
      stateRef.current
    );
    if (initialOffline) {
      telemetry.logLifecycle(
        'offline_catchup',
        {
          elapsedSec: initialOffline.elapsedSec,
          totalItems: initialOffline.totalItems,
          totalCashEarned: initialOffline.totalCashEarned,
          newDiscoveries: initialOffline.newDiscoveries,
          shouldShowSummary: initialOffline.shouldShowSummary,
        },
        stateRef.current
      );
    }

    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const sweetSpotSec = Math.round(sweetSpotSecRef.current);
        sweetSpotSecRef.current = 0;
        telemetry.logDebug(
          'session_heartbeat',
          {
            activeTab: activeTabRef.current,
            inSweetSpot: isAcceleratorThermalSweetSpot(stateRef.current),
            sweetSpotSec,
          },
          stateRef.current
        );
      }
    }, 60_000);

    return () => {
      window.clearInterval(heartbeat);
      cleanup();
    };
  }, []);

  // Log power overload and accelerator overheat state transitions with outage durations
  useEffect(() => {
    const overheated = Boolean(state.acceleratorOverheated);
    if (overheated !== prevOverheatedRef.current) {
      prevOverheatedRef.current = overheated;
      if (overheated) {
        overheatStartedAtRef.current = Date.now();
        telemetry.logDebug(
          'accelerator_overheat_start',
          { acceleratorHeat: Math.round(state.acceleratorHeat) },
          state,
          'WARNING'
        );
      } else {
        const durationSec = overheatStartedAtRef.current
          ? Math.max(0, Math.round((Date.now() - overheatStartedAtRef.current) / 1000))
          : 0;
        overheatStartedAtRef.current = null;
        telemetry.logDebug(
          'accelerator_overheat_recovered',
          { acceleratorHeat: Math.round(state.acceleratorHeat), durationSec },
          state,
          'DEBUG'
        );
      }
    }

    const overloaded = getUsedPowerMW(state) > getMaxPowerMW(state);
    if (overloaded !== prevPowerOverloadRef.current) {
      prevPowerOverloadRef.current = overloaded;
      if (overloaded) {
        overloadStartedAtRef.current = Date.now();
        telemetry.logDebug(
          'power_overload_entered',
          { usedMW: getUsedPowerMW(state), maxMW: getMaxPowerMW(state) },
          state,
          'WARNING'
        );
      } else {
        const durationSec = overloadStartedAtRef.current
          ? Math.max(0, Math.round((Date.now() - overloadStartedAtRef.current) / 1000))
          : 0;
        overloadStartedAtRef.current = null;
        telemetry.logDebug(
          'power_overload_cleared',
          { usedMW: getUsedPowerMW(state), maxMW: getMaxPowerMW(state), durationSec },
          state,
          'DEBUG'
        );
      }
    }
  }, [state]);

  useEffect(() => {
    retroAudio.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastNotice, 'id'>) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.action ? 4500 : 3200);
  }, []);

  const announceDiscoveries = useCallback(
    (symbols: string[], totalCount: number, bonusCash: number, source = 'mining') => {
      if (symbols.length === 0) return;
      retroAudio.playDiscovery();
      telemetry.logUserAction(
        'element_discovered',
        { symbols, count: symbols.length, totalDiscovered: totalCount, bonusCash, source },
        stateRef.current
      );
      const first = ELEMENT_BY_SYMBOL[symbols[0]];
      const extra = symbols.length > 1 ? ` (+${symbols.length - 1} more)` : '';
      const bonusLabel = bonusCash > 0 ? `+${formatCash(bonusCash)} Discovery Bonus • ` : '';
      pushToast({
        kind: 'discovery',
        title: `NEW ELEMENT! #${String(first.z).padStart(3, '0')} ${first.symbol} — ${first.name}${extra}`,
        subtitle: `${bonusLabel}Periodic Table ${totalCount}/${TOTAL_ELEMENTS}`,
      });
    },
    [pushToast]
  );

  const announceTrophies = useCallback(
    (trophyIds: TrophyId[], nextState: GameState) => {
      if (trophyIds.length === 0) return;
      retroAudio.playLandmark();
      for (const tid of trophyIds) {
        const def = TROPHY_BY_ID[tid];
        if (!def) continue;
        telemetry.logUserAction(
          'trophy_unlocked',
          { trophyId: tid, repEarned: def.reputationReward, totalTrophies: nextState.trophies?.length ?? 0 },
          nextState
        );
      }
      const first = TROPHY_BY_ID[trophyIds[0]];
      const extra = trophyIds.length > 1 ? ` (+${trophyIds.length - 1} more)` : '';
      if (first) {
        pushToast({
          kind: 'discovery',
          title: `🏆 TROPHY EARNED: ${first.name}${extra}!`,
          subtitle: `+${first.reputationReward} Rep • View in Town → Trophies`,
        });
      }
    },
    [pushToast]
  );

  // Core wall-clock simulation loop + mobile/PWA background resume catch-up
  useEffect(() => {
    const syncElapsed = () => {
      const now = Date.now();
      setNowMs(now);
      const elapsedSec = Math.max(0, (now - stateRef.current.lastTickAt) / 1000);
      if (elapsedSec < 0.2) return;

      if (elapsedSec >= 5) {
        // App was backgrounded, suspended, or throttled — catch up at 100% active rate
        const { nextState: caughtUpState, report } = calculateOfflineProgress(stateRef.current, now);
        const trophyEval = evaluateTrophies(caughtUpState);
        const nextState = trophyEval.nextState;
        stateRef.current = nextState;
        setState(nextState);
        saveGameState(nextState);

        if (trophyEval.newlyUnlocked.length > 0) {
          announceTrophies(trophyEval.newlyUnlocked, nextState);
        }

        if (report) {
          telemetry.logLifecycle(
            'offline_catchup',
            {
              elapsedSec: report.elapsedSec,
              totalItems: report.totalItems,
              totalCashEarned: report.totalCashEarned,
              newDiscoveries: report.newDiscoveries,
              shouldShowSummary: report.shouldShowSummary,
            },
            nextState
          );
        }

        if (report?.shouldShowSummary) {
          setOfflineReport((prev) => (prev ? mergeOfflineReports(prev, report) : report));
          if (report.newDiscoveries.length > 0) retroAudio.playDiscovery();
          else if (report.totalCashEarned > 0) retroAudio.playCash();
        } else if (report && report.newDiscoveries.length > 0) {
          announceDiscoveries(
            report.newDiscoveries,
            nextState.discovered.length,
            report.discoveryBonusEarned,
            'offline'
          );
        }
        return;
      }

      const res = stepGame(stateRef.current, elapsedSec, now);
      if (isAcceleratorThermalSweetSpot(res.nextState)) {
        sweetSpotSecRef.current += elapsedSec;
      }
      const trophyEval = evaluateTrophies(res.nextState);
      const finalState = trophyEval.nextState;
      stateRef.current = finalState;
      setState(finalState);
      saveGameState(finalState);

      if (res.newDiscoveries.length > 0) {
        announceDiscoveries(
          res.newDiscoveries,
          finalState.discovered.length,
          res.discoveryBonusEarned,
          'tick'
        );
      }
      if (trophyEval.newlyUnlocked.length > 0) {
        announceTrophies(trophyEval.newlyUnlocked, finalState);
      }
    };

    const interval = window.setInterval(syncElapsed, 1000);

    const persistTimestamp = () => {
      // Save current state as-is so elapsed inactive time starts accurately from lastTickAt
      saveGameState(stateRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncElapsed();
      } else {
        // Flush any fraction of a second before suspending, then save
        syncElapsed();
        persistTimestamp();
      }
    };

    const handleResume = () => {
      if (document.visibilityState !== 'hidden') {
        syncElapsed();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);
    window.addEventListener('pagehide', persistTimestamp);
    window.addEventListener('beforeunload', persistTimestamp);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
      window.removeEventListener('pagehide', persistTimestamp);
      window.removeEventListener('beforeunload', persistTimestamp);
    };
  }, [announceDiscoveries, announceTrophies]);

  const handleBoostRig = useCallback(
    (rigId: string) => {
      const rig = stateRef.current.rigs.find((r) => r.id === rigId);
      const wasOverheated =
        Boolean(rig && isAcceleratorSite(rig.siteId)) && stateRef.current.acceleratorOverheated;
      const res = boostRig(stateRef.current, rigId);
      if (res.insufficientCash) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'boost_rig', reason: 'insufficient_cash', rigId, siteId: rig?.siteId }, stateRef.current);
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);

      telemetry.logUserAction(
        wasOverheated ? 'vent_accelerator_heat' : 'boost_rig',
        {
          siteId: rig?.siteId,
          targetSymbol: rig?.targetSymbol,
          level: rig?.level,
          costPaid: res.costPaid,
          harvested: res.harvestedRigIds.length > 0,
        },
        res.nextState
      );

      if (wasOverheated) {
        retroAudio.playVent();
      } else if (res.newDiscoveries.length > 0) {
        announceDiscoveries(
          res.newDiscoveries,
          res.nextState.discovered.length,
          res.discoveryBonusEarned,
          'boost'
        );
      } else if (res.autoSoldCash > 0) {
        retroAudio.playCash();
      } else if (res.harvestedRigIds.length > 0) {
        retroAudio.playHarvest();
      } else {
        retroAudio.playTap();
      }
    },
    [announceDiscoveries]
  );

  const handleSellRig = useCallback(
    (rigId: string) => {
      const res = sellRig(stateRef.current, rigId);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'sell_rig', rigId }, stateRef.current);
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCash();
      telemetry.logUserAction(
        'sell_rig',
        {
          siteId: res.soldRig.siteId,
          rigNumber: res.soldRig.rigNumber,
          targetSymbol: res.soldRig.targetSymbol,
          level: res.soldRig.level,
          refundCash: res.refundCash,
          returnedModules: res.returnedModules.length,
        },
        res.nextState
      );
      const site = SITE_BY_ID[res.soldRig.siteId];
      const modNote =
        res.returnedModules.length > 0
          ? ` • ${res.returnedModules.length} Foundry module${res.returnedModules.length === 1 ? '' : 's'} returned`
          : '';
      pushToast({
        kind: 'cash',
        title: `Sold ${site.shortName} #${res.soldRig.rigNumber} (+${formatCash(res.refundCash)})`,
        subtitle: `Was mining ${res.soldRig.targetSymbol}${modNote}`,
      });
    },
    [pushToast]
  );

  const handleToggleRigAutoSell = useCallback(
    (rigId: string) => {
      const next = toggleRigAutoSell(stateRef.current, rigId);
      if (!next) {
        retroAudio.playError();
        return;
      }
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      const rig = next.rigs.find((r) => r.id === rigId);
      if (rig) {
        telemetry.logUserAction(
          'toggle_rig_auto_sell',
          {
            siteId: rig.siteId,
            rigNumber: rig.rigNumber,
            targetSymbol: rig.targetSymbol,
            autoSell: Boolean(rig.autoSell),
            threshold: Math.max(0, Math.floor(rig.autoSellThreshold ?? 0)),
          },
          next
        );
        if (rig.autoSell) retroAudio.playCash();
        else retroAudio.playTap();
        const site = SITE_BY_ID[rig.siteId];
        const threshold = Math.max(0, Math.floor(rig.autoSellThreshold ?? 0));
        pushToast({
          kind: rig.autoSell ? 'cash' : 'info',
          title: `${site.shortName} #${rig.rigNumber}: Auto-Sell ${rig.autoSell ? 'ON' : 'OFF'}`,
          subtitle: rig.autoSell
            ? threshold > 0
              ? `Will stockpile ${rig.targetSymbol} up to ${threshold}, then auto-sell surplus.`
              : `Mined ${rig.targetSymbol} will sell immediately for live market cash.`
            : `Mined ${rig.targetSymbol} will be stored in your stockpile.`,
        });
      }
    },
    [pushToast]
  );

  const handleSetRigAutoSellThreshold = useCallback((rigId: string, threshold: number) => {
    const next = setRigAutoSellThreshold(stateRef.current, rigId, threshold);
    if (!next) return;
    stateRef.current = next;
    setState(next);
    saveGameState(next);
    const rig = next.rigs.find((r) => r.id === rigId);
    if (rig) {
      telemetry.logUserAction(
        'set_rig_auto_sell_threshold',
        { siteId: rig.siteId, rigNumber: rig.rigNumber, targetSymbol: rig.targetSymbol, threshold },
        next
      );
    }
  }, []);

  const handleLevelUpRig = useCallback(
    (rigId: string) => {
      const prevCash = stateRef.current.cash;
      const next = levelUpRig(stateRef.current, rigId);
      if (!next) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'level_up_rig', rigId }, stateRef.current);
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - next.cash));
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const rig = next.rigs.find((r) => r.id === rigId);
      if (rig) {
        const mwCutPct = Math.round((1 - getRigLevelPowerFactor(rig.level)) * 100);
        const heatCutPct = Math.round((1 - getRigLevelHeatFactor(rig.level)) * 100);
        const slots = getRigModuleSlotCount(rig.level);
        const unlockedNewSlot = rig.level === 3 || rig.level === 5;
        telemetry.logUserAction(
          'level_up_rig',
          {
            siteId: rig.siteId,
            rigNumber: rig.rigNumber,
            newLevel: rig.level,
            targetSymbol: rig.targetSymbol,
            moduleSlots: slots,
            cashSpent,
          },
          next
        );
        const site = SITE_BY_ID[rig.siteId];
        const heatText = isAcceleratorSite(rig.siteId) ? ` • -${heatCutPct}% Heat` : '';
        const slotText = unlockedNewSlot ? ` • ★ Unlocked Foundry Slot #${slots}!` : '';
        pushToast({
          kind: unlockedNewSlot ? 'discovery' : 'upgrade',
          title: `${site.shortName} #${rig.rigNumber} → Lv.${rig.level}!`,
          subtitle: `-${mwCutPct}% Base MW${heatText}${slotText}`,
        });
      }
    },
    [pushToast]
  );

  const handleVentCore = useCallback(() => {
    const next = ventAcceleratorCore(stateRef.current);
    if (!next) return;
    stateRef.current = next;
    setState(next);
    saveGameState(next);
    retroAudio.playVent();
    telemetry.logUserAction(
      'vent_accelerator_heat',
      { heatAfter: Math.round(next.acceleratorHeat), source: 'core_banner' },
      next
    );
  }, []);

  const handleBuyRig = useCallback(
    (siteId: SiteId, initialTarget: string) => {
      const prevCash = stateRef.current.cash;
      const res = buyNewRig(stateRef.current, siteId, initialTarget);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'buy_rig', siteId, initialTarget }, stateRef.current);
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - res.nextState.cash));
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playUpgrade();
      telemetry.logUserAction(
        'buy_rig',
        {
          siteId,
          targetSymbol: res.newRig.targetSymbol,
          rigNumber: res.newRig.rigNumber,
          cashSpent,
        },
        res.nextState
      );
      const site = SITE_BY_ID[siteId];
      const newRigId = res.newRig.id;
      pushToast({
        kind: 'upgrade',
        title: `${site.shortName} #${res.newRig.rigNumber} commissioned!`,
        subtitle: `Mining ${res.newRig.targetSymbol} (${ELEMENT_BY_SYMBOL[res.newRig.targetSymbol].name}).`,
        action: {
          label: 'VIEW RIG ▸',
          onClick: () => {
            telemetry.logUserAction('jump_to_owned_rig', { siteId, source: 'buy_toast' }, stateRef.current);
            setRigFocus({ rigId: newRigId, siteId, nonce: Date.now() });
            switchTab('rigs', 'focus');
            retroAudio.playTap();
          },
        },
      });
    },
    [pushToast, switchTab]
  );

  const handleBuyUpgrade = useCallback(
    (upgradeId: UpgradeId) => {
      const prevCash = stateRef.current.cash;
      const next = purchaseUpgrade(stateRef.current, upgradeId);
      if (!next) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'buy_upgrade', upgradeId }, stateRef.current);
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - next.cash));
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const newLevel = next.upgrades[upgradeId];
      telemetry.logUserAction('buy_upgrade', { upgradeId, newLevel, cashSpent }, next);
      const def = UPGRADE_BY_ID[upgradeId];
      pushToast({
        kind: 'upgrade',
        title: `${def.name} Lv.${newLevel}`,
        subtitle: def.effectSummary(newLevel),
      });
    },
    [pushToast]
  );

  const handleSellElement = useCallback(
    (symbol: string, qty: number) => {
      const res = sellElement(stateRef.current, symbol, qty);
      if (!res) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCash();
      telemetry.logUserAction(
        'sell_element',
        { symbol, qty: res.sold, earned: res.earned },
        res.nextState
      );
      pushToast({
        kind: 'cash',
        title: `Sold ${res.sold} ${symbol} for ${formatCash(res.earned)}`,
      });
    },
    [pushToast]
  );

  const handleCompleteContract = useCallback(
    (contractId: string) => {
      const contract = stateRef.current.contracts.find((c) => c.id === contractId);
      const res = completeContract(stateRef.current, contractId);
      if (!res) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playContract();
      const isCompoundOrder = Boolean(
        contract?.compoundRequirements && contract.compoundRequirements.length > 0
      );
      telemetry.logUserAction(
        'complete_contract',
        {
          title: contract?.title,
          cashEarned: res.cashEarned,
          repEarned: res.repEarned,
          isCompoundOrder,
          ...(isCompoundOrder
            ? {
                compounds: contract?.compoundRequirements?.map(
                  (c) => `${c.compoundId}:${c.amount}`
                ),
              }
            : {}),
          elements: contract?.requirements.map((r) => `${r.symbol}:${r.amount}`),
        },
        res.nextState
      );
      pushToast({
        kind: 'cash',
        title: `Contract Delivered! +${formatCash(res.cashEarned)}`,
        subtitle: `+${res.repEarned} Municipal Reputation earned`,
      });
    },
    [pushToast]
  );

  const handleToggleSound = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      retroAudio.setEnabled(next.soundEnabled);
      if (next.soundEnabled) retroAudio.playTap();
      saveGameState(next);
      telemetry.logUserAction('toggle_sound', { enabled: next.soundEnabled }, next);
      return next;
    });
  }, []);

  const handleToggleScanlines = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, scanlinesEnabled: !prev.scanlinesEnabled };
      saveGameState(next);
      telemetry.logUserAction('toggle_scanlines', { enabled: next.scanlinesEnabled }, next);
      return next;
    });
  }, []);

  const handleImportSave = useCallback((rawJson: string): boolean => {
    const parsed = parseAndValidateSave(rawJson);
    if (!parsed) {
      retroAudio.playError();
      telemetry.logDebug('save_import_failed', { length: rawJson.length }, stateRef.current, 'WARNING');
      return false;
    }
    const refreshed = { ...parsed, lastTickAt: Date.now() };
    stateRef.current = refreshed;
    setState(refreshed);
    saveGameState(refreshed);
    retroAudio.playUpgrade();
    telemetry.logUserAction('save_import', { discovered: refreshed.discovered.length, rigs: refreshed.rigs.length }, refreshed);
    return true;
  }, []);

  const handleResetSave = useCallback(() => {
    telemetry.clearPlayerHistory();
    telemetry.logUserAction('save_reset', undefined, stateRef.current);
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = createInitialState(Date.now());
    stateRef.current = fresh;
    setState(fresh);
    saveGameState(fresh);
    setOfflineReport(null);
    scrollPositionsRef.current = {};
    setVisitedTabs({ rigs: true });
    setSaveResetNonce((n) => n + 1);
    switchTab('rigs', 'top');
    retroAudio.playTap();
  }, [switchTab]);

  const handleInstallPwa = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    telemetry.logUserAction('pwa_install_result', { outcome: choice.outcome }, stateRef.current);
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }, [installPrompt]);

  const handleJumpToBuyRig = useCallback(
    (siteId: SiteId, symbol: string) => {
      telemetry.logUserAction('jump_to_buy_rig', { siteId, symbol }, stateRef.current);
      setInspectedSymbol(null);
      setShopFocus({ siteId, symbol, nonce: Date.now() });
      switchTab('shop', 'focus');
      retroAudio.playTap();
    },
    [switchTab]
  );

  const handleJumpToOwnedRig = useCallback(
    (rigId: string, siteId: SiteId) => {
      telemetry.logUserAction('jump_to_owned_rig', { siteId }, stateRef.current);
      setInspectedSymbol(null);
      setRigFocus({ rigId, siteId, nonce: Date.now() });
      switchTab('rigs', 'focus');
      retroAudio.playTap();
    },
    [switchTab]
  );

  const handleClearShopFocus = useCallback(() => {
    setShopFocus(null);
  }, []);

  const handleClearRigFocus = useCallback(() => {
    setRigFocus(null);
  }, []);

  const handleInspectElement = useCallback((symbol: string) => {
    telemetry.logUserAction('inspect_element', { symbol }, stateRef.current);
    setInspectedSymbol(symbol);
  }, []);

  const handleInspectRequirement = useCallback(
    (symbol: string) => {
      telemetry.logUserAction('inspect_requirement', { symbol }, stateRef.current);
      switchTab('table', 'restore');
      setInspectedSymbol(symbol);
      retroAudio.playTap();
    },
    [switchTab]
  );

  const handleGoToFoundry = useCallback(() => {
    telemetry.logUserAction('jump_to_foundry', undefined, stateRef.current);
    setTownSectionFocus({ section: 'foundry', nonce: Date.now() });
    switchTab('town', 'top');
    retroAudio.playTap();
  }, [switchTab]);

  const handleInspectCompound = useCallback(
    (compoundId: CompoundId) => {
      telemetry.logUserAction('jump_contract_to_compound', { compoundId }, stateRef.current);
      setTownSectionFocus({ section: 'foundry', compoundId, nonce: Date.now() });
      switchTab('town', 'focus');
      retroAudio.playTap();
    },
    [switchTab]
  );

  const handleCraftCompound = useCallback(
    (compoundId: CompoundId, qty: number) => {
      const prevCash = stateRef.current.cash;
      const res = craftCompound(stateRef.current, compoundId, qty);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'craft_compound', compoundId, qty }, stateRef.current);
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - res.nextState.cash));
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCraft();
      telemetry.logUserAction(
        'craft_compound',
        { compoundId, qty: res.crafted, cashSpent },
        res.nextState
      );
      const def = COMPOUND_BY_ID[compoundId];
      pushToast({
        kind: 'upgrade',
        title: `Crafted ${res.crafted}× ${def.name}`,
        subtitle: `Foundry stock: x${res.nextState.compounds?.[compoundId] ?? 0} • ${def.moduleEffect.summary}`,
      });
    },
    [pushToast]
  );

  const handleSellCompound = useCallback(
    (compoundId: CompoundId, qty: number) => {
      const res = sellCompound(stateRef.current, compoundId, qty);
      if (!res) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCash();
      telemetry.logUserAction(
        'sell_compound',
        { compoundId, qty: res.sold, earned: res.earned },
        res.nextState
      );
      const def = COMPOUND_BY_ID[compoundId];
      pushToast({
        kind: 'cash',
        title: `Sold ${res.sold}× ${def.name}`,
        subtitle: `+${formatCash(res.earned)}`,
      });
    },
    [pushToast]
  );

  const handleEquipRigModule = useCallback(
    (
      rigId: string,
      slotIndex: number,
      moduleId: CompoundId | null,
      source: 'rig_drawer' | 'foundry_quick_equip' | 'foundry_picker' = 'rig_drawer'
    ) => {
      const next = equipRigModule(stateRef.current, rigId, slotIndex, moduleId);
      if (!next) {
        retroAudio.playError();
        telemetry.logDebug(
          'action_rejected',
          { action: 'equip_rig_module', rigId, slotIndex, moduleId, source },
          stateRef.current
        );
        return;
      }
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const rig = next.rigs.find((r) => r.id === rigId);
      if (rig) {
        telemetry.logUserAction(
          moduleId ? 'equip_rig_module' : 'unequip_rig_module',
          { siteId: rig.siteId, rigNumber: rig.rigNumber, slotIndex, moduleId, source },
          next
        );
        const site = SITE_BY_ID[rig.siteId];
        if (moduleId) {
          const def = COMPOUND_BY_ID[moduleId];
          pushToast({
            kind: 'upgrade',
            title: `Slot #${slotIndex + 1}: ${def.name}`,
            subtitle: `${site.shortName} #${rig.rigNumber}: ${def.moduleEffect.summary}`,
          });
        } else {
          pushToast({
            kind: 'info',
            title: `Slot #${slotIndex + 1} Unequipped`,
            subtitle: `Returned to Foundry stockpile`,
          });
        }
      }
    },
    [pushToast]
  );

  const handleBuildLandmark = useCallback(
    (landmarkId: LandmarkId) => {
      const prevCash = stateRef.current.cash;
      const res = buildLandmark(stateRef.current, landmarkId);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug('action_rejected', { action: 'build_landmark', landmarkId }, stateRef.current);
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - res.nextState.cash));
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playLandmark();
      telemetry.logUserAction(
        'build_landmark',
        {
          landmarkId,
          repEarned: res.repEarned,
          totalBuilt: res.nextState.landmarks.length,
          cashSpent,
        },
        res.nextState
      );
      const def = LANDMARK_BY_ID[landmarkId];
      pushToast({
        kind: 'discovery',
        title: `LANDMARK BUILT: ${def.name}!`,
        subtitle: `${def.perkLabel} • +${res.repEarned} Rep`,
      });
    },
    [pushToast]
  );

  const handleBuildMegaProjectStage = useCallback(
    (projectId: MegaProjectId) => {
      const prevCash = stateRef.current.cash;
      const res = buildMegaProjectStage(stateRef.current, projectId);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug(
          'action_rejected',
          { action: 'build_mega_project', projectId },
          stateRef.current
        );
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - res.nextState.cash));
      const trophyEval = evaluateTrophies(res.nextState);
      const finalState = trophyEval.nextState;
      stateRef.current = finalState;
      setState(finalState);
      saveGameState(finalState);
      retroAudio.playLandmark();
      telemetry.logUserAction(
        'build_mega_project',
        {
          projectId,
          newStage: res.newStage,
          repEarned: res.repEarned,
          cashSpent,
        },
        finalState
      );
      const def = MEGA_PROJECT_BY_ID[projectId];
      const stageDef = def.stages[res.newStage - 1];
      pushToast({
        kind: 'discovery',
        title: `✦ ${def.name} — STAGE ${res.newStage}/${def.stages.length}!`,
        subtitle: `${stageDef?.perkSummary ?? ''} • +${res.repEarned} Rep`,
      });
      if (trophyEval.newlyUnlocked.length > 0) {
        announceTrophies(trophyEval.newlyUnlocked, finalState);
      }
    },
    [pushToast, announceTrophies]
  );

  const handleSynthesizePeriod8 = useCallback(
    (symbol: Period8Symbol) => {
      const prevCash = stateRef.current.cash;
      const res = synthesizePeriod8Element(stateRef.current, symbol);
      if (!res) {
        retroAudio.playError();
        telemetry.logDebug(
          'action_rejected',
          { action: 'synthesize_period8', symbol },
          stateRef.current
        );
        return;
      }
      const cashSpent = Math.max(0, Math.round(prevCash - res.nextState.cash));
      const trophyEval = evaluateTrophies(res.nextState);
      const finalState = trophyEval.nextState;
      stateRef.current = finalState;
      setState(finalState);
      saveGameState(finalState);
      if (res.isNew) {
        retroAudio.playCompletionFanfare();
      } else {
        retroAudio.playDiscovery();
      }
      telemetry.logUserAction(
        'synthesize_period8',
        {
          symbol,
          isNew: res.isNew,
          repEarned: res.repEarned,
          cashSpent,
          triggeredOverheat: res.triggeredOverheat,
          totalPeriod8: finalState.period8Discovered?.length ?? 0,
        },
        finalState
      );
      const def = PERIOD8_BY_SYMBOL[symbol];
      pushToast({
        kind: 'discovery',
        title: `⚛ #${def.z} ${def.symbol} — ${def.name}${res.isNew ? ' DISCOVERED!' : ' SYNTHESIZED'}`,
        subtitle: `${
          res.isNew
            ? `Period 8 (${finalState.period8Discovered?.length ?? 0}/${TOTAL_PERIOD8_ELEMENTS}) • +5% Speed & Cash`
            : `Owned: ${finalState.period8Inventory?.[symbol] ?? 1}`
        }${res.triggeredOverheat ? ' • CORE OVERHEATED!' : ''}`,
      });
      if (trophyEval.newlyUnlocked.length > 0) {
        announceTrophies(trophyEval.newlyUnlocked, finalState);
      }
    },
    [pushToast, announceTrophies]
  );

  const startCompletionCelebration = useCallback((isReplay = false) => {
    setCelebrationRunId((n) => n + 1);
    setCelebrationPhase('fireworks');
    retroAudio.playCompletionFanfare();
    telemetry.logUserAction(
      isReplay ? 'replay_completion_fireworks' : 'all_elements_completed',
      { totalElements: TOTAL_ELEMENTS },
      stateRef.current
    );
  }, []);

  // Trigger fireworks -> congratulations popup immediately when the 118th element is collected!
  useEffect(() => {
    if (
      state.discovered.length >= TOTAL_ELEMENTS &&
      !state.completionCelebrated &&
      !offlineReport &&
      celebrationPhase === null
    ) {
      const marked = markCompletionCelebrated(stateRef.current);
      stateRef.current = marked;
      setState(marked);
      saveGameState(marked);
      startCompletionCelebration();
    }
  }, [
    state.discovered.length,
    state.completionCelebrated,
    offlineReport,
    celebrationPhase,
    startCompletionCelebration,
  ]);

  // Transition from fireworks display to the Congratulations popup after ~3.8 seconds
  useEffect(() => {
    if (celebrationPhase !== 'fireworks') return;
    const timer = window.setTimeout(() => {
      setCelebrationPhase('modal');
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [celebrationPhase, celebrationRunId]);

  const allElementsCollected = state.discovered.length >= TOTAL_ELEMENTS;
  const usedMW = getUsedPowerMW(state);
  const maxMW = getMaxPowerMW(state);
  const powerOverload = usedMW > maxMW;

  const readyContractsCount = state.contracts.filter((c) =>
    canCompleteContract(state, c)
  ).length;

  const readyLandmarksCount = LANDMARKS.filter(
    (l) => !hasLandmark(state, l.id) && canAffordCost(state, l.cost)
  ).length;

  const readyMegaStagesCount = allElementsCollected
    ? MEGA_PROJECTS.filter((p) => {
        const st = getMegaProjectStage(state, p.id);
        return st < p.stages.length && canAffordCost(state, p.stages[st].cost);
      }).length
    : 0;

  const readyPeriod8Count = allElementsCollected
    ? PERIOD8_ELEMENTS.filter((el) => canSynthesizePeriod8(state, el.symbol).ok).length
    : 0;

  const readyTownActionsCount = readyLandmarksCount + readyMegaStagesCount + readyPeriod8Count;

  const affordableShopTotal =
    SITES.filter((site) => {
      const owned = getRigsBySite(state, site.id).length;
      return owned < site.maxRigs && canAffordCost(state, getEffectiveBuyRigCost(state, site.id, owned));
    }).length +
    UPGRADES.filter((u) => {
      const cur = state.upgrades[u.id];
      return cur < u.maxLevel && canAffordCost(state, u.getCost(cur + 1));
    }).length;

  const navTabs: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge: number;
    badgeColor: string;
  }[] = [
    {
      id: 'rigs',
      label: 'RIGS',
      icon: <TabRigsIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: state.rigs.length,
      badgeColor: 'bg-[#2968b8] text-white',
    },
    {
      id: 'shop',
      label: 'SHOP',
      icon: <TabShopIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: affordableShopTotal,
      badgeColor: 'bg-[#38c958] text-[#0b2412]',
    },
    {
      id: 'town',
      label: 'TOWN',
      icon: <TabTownIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: readyTownActionsCount,
      badgeColor: 'bg-[#ffe066] text-[#211604]',
    },
    {
      id: 'table',
      label: 'TABLE',
      icon: <TabTableIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: 0,
      badgeColor: '',
    },
    {
      id: 'market',
      label: 'MARKET',
      icon: <TabMarketIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: readyContractsCount,
      badgeColor: 'bg-[#ffe066] text-[#211604]',
    },
    {
      id: 'menu',
      label: 'MENU',
      icon: <TabMenuIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      badge: 0,
      badgeColor: '',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {state.scanlinesEnabled && <div className="scanlines-overlay" />}

      {/* Sticky Top Municipal HUD (with iOS/Android safe-area-inset-top breathing room) */}
      <header className="sticky top-0 z-30 console-header">
        <div className="max-w-2xl mx-auto px-3 pb-2.5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 bg-[#1e2d3d] border-2 border-[#182028] shadow-[2px_2px_0_#0d151e] overflow-hidden shrink-0">
                <img
                  src="/favicon-64.png?v=64bit"
                  alt="Mendeleev's Municipal Works"
                  className="w-full h-full object-cover block"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <h1 className="font-pixel text-[9px] sm:text-[11px] text-[#ffe066] drop-shadow-[2px_2px_0_#182028] truncate">
                MENDELEEV&apos;S MUNICIPAL WORKS
              </h1>
            </div>

            <button
              onClick={handleToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="retro-btn retro-btn-blue px-2 py-1 text-[9px] shrink-0"
            >
              <SoundIcon enabled={state.soundEnabled} className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Compact Municipal HUD Readouts: Cash, Power MW, Periodic Table X/118 */}
          <div className="grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)_minmax(0,1.1fr)] gap-1.5">
            <div className="bg-[#f8f7ee] border-2 border-[#182028] px-1 sm:px-2 py-1 flex items-center gap-1 sm:gap-1.5 min-w-0 shadow-[inset_0_2px_0_#ffffff]">
              <CoinIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="font-pixel text-[7px] sm:text-[9px] text-[#182028] truncate">
                {formatCash(state.cash)}
              </span>
            </div>

            <div
              className={`border-2 border-[#182028] px-1 sm:px-2 py-1 flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 shadow-[inset_0_2px_0_#ffffff] ${
                powerOverload ? 'bg-[#ffe0e3]' : 'bg-[#f8f7ee]'
              }`}
            >
              <BoltIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span
                className={`font-pixel text-[7px] sm:text-[9px] whitespace-nowrap ${
                  powerOverload ? 'text-[#cc2936]' : 'text-[#182028]'
                }`}
              >
                {usedMW >= 10_000 || maxMW >= 10_000
                  ? `${(usedMW / 1000).toFixed(1)}/${(maxMW / 1000).toFixed(1)}GW`
                  : `${usedMW}/${maxMW}MW`}
              </span>
            </div>

            <button
              onClick={() => {
                switchTab('table', 'restore');
                retroAudio.playTap();
              }}
              title={
                allElementsCollected
                  ? 'All 118 Elements Collected!'
                  : `${state.discovered.length} of ${TOTAL_ELEMENTS} elements collected`
              }
              className={`border-2 px-1 sm:px-2 py-1 flex items-center justify-center gap-1 min-w-0 cursor-pointer ${
                allElementsCollected
                  ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d] shadow-[inset_0_2px_0_#9effb5] hover:bg-[#49e870]'
                  : 'bg-[#f8f7ee] border-[#182028] text-[#182028] shadow-[inset_0_2px_0_#ffffff] hover:bg-[#fff8d6]'
              }`}
            >
              {allElementsCollected ? (
                <svg
                  viewBox="0 0 12 12"
                  shapeRendering="crispEdges"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width="12" height="12" fill="#04240d" />
                  <rect x="1" y="1" width="10" height="10" fill="#188c34" />
                  <rect x="2" y="6" width="2" height="2" fill="#ffffff" />
                  <rect x="4" y="8" width="2" height="2" fill="#ffffff" />
                  <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
                  <rect x="8" y="4" width="2" height="2" fill="#ffffff" />
                  <rect x="9" y="2" width="1" height="2" fill="#ffffff" />
                </svg>
              ) : (
                <ElementVialIcon collected className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              )}
              <span className="font-pixel text-[7px] sm:text-[9px] whitespace-nowrap">
                {state.discovered.length}/{TOTAL_ELEMENTS}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating Retro Toast Box (clears safe-area-inset-top cleanly) */}
      {toasts.length > 0 && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-3 space-y-1.5 pointer-events-none"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 96px)' }}
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-3 py-2 border-3 border-[#182028] shadow-[0_4px_0_#0d151e] animate-pop flex items-center justify-between gap-2 ${
                t.action ? 'pointer-events-auto' : ''
              } ${
                t.kind === 'discovery'
                  ? 'bg-[#d8f5de] text-[#0b2412]'
                  : t.kind === 'cash'
                  ? 'bg-[#fff5cc] text-[#211604]'
                  : 'bg-[#f8f7ee] text-[#182028]'
              }`}
            >
              <div className="min-w-0">
                <div className="font-pixel text-[9px] leading-snug">▶ {t.title}</div>
                {t.subtitle && <div className="text-sm opacity-90">{t.subtitle}</div>}
              </div>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    const fn = t.action?.onClick;
                    setToasts((prev) => prev.filter((item) => item.id !== t.id));
                    fn?.();
                  }}
                  className="retro-btn retro-btn-blue px-2 py-1 text-[7px] shrink-0"
                >
                  {t.action.label}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main Scrollable Viewport */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-3 pt-3 pb-28">
        {allElementsCollected && (
          <div className="mb-3 retro-box p-3 bg-[#d8f5de] text-center space-y-1.5">
            <div className="font-pixel text-xs text-[#0f471e]">
              ✓ ★ ALL 118 ELEMENTS COLLECTED! ★
            </div>
            <p className="text-base text-[#182028]">
              Grand Chemist of Mendeleev&apos;s Municipal Works — the Periodic Table is complete!
            </p>
            <button
              type="button"
              onClick={() => startCompletionCelebration(true)}
              className="retro-btn retro-btn-gold px-3 py-1 text-[7px]"
            >
              🎆 REPLAY FIREWORKS &amp; TROPHY
            </button>
          </div>
        )}

        <TabPane active={activeTab === 'rigs' || activeTab === 'shop'}>
          <WorksTab
            key={`works-${saveResetNonce}`}
            mode={activeTab === 'rigs' || activeTab === 'shop' ? activeTab : lastWorksModeRef.current}
            state={state}
            shopFocus={shopFocus}
            rigFocus={rigFocus}
            onClearShopFocus={handleClearShopFocus}
            onClearRigFocus={handleClearRigFocus}
            onGoToShop={(initialSection) => {
              switchTab('shop', initialSection === 'utilities' ? 'top' : 'restore');
              retroAudio.playTap();
            }}
            onGoToFoundry={handleGoToFoundry}
            onVentCore={handleVentCore}
            onBoostRig={handleBoostRig}
            onSellRig={handleSellRig}
            onToggleRigAutoSell={handleToggleRigAutoSell}
            onSetRigAutoSellThreshold={handleSetRigAutoSellThreshold}
            onEquipRigModule={handleEquipRigModule}
            onLevelUpRig={handleLevelUpRig}
            onBuyRig={handleBuyRig}
            onBuyUpgrade={handleBuyUpgrade}
            onInspectElement={handleInspectElement}
            onInspectRequirement={handleInspectRequirement}
          />
        </TabPane>

        {visitedTabs.town && (
          <TabPane active={activeTab === 'town'}>
            <TownTab
              key={`town-${saveResetNonce}`}
              state={state}
              sectionFocus={townSectionFocus}
              onCraftCompound={handleCraftCompound}
              onSellCompound={handleSellCompound}
              onEquipRigModule={handleEquipRigModule}
              onBuildLandmark={handleBuildLandmark}
              onBuildMegaProjectStage={handleBuildMegaProjectStage}
              onSynthesizePeriod8={handleSynthesizePeriod8}
              onVentCore={handleVentCore}
              onInspectPeriod8={(sym) => {
                setSelectedPeriod8Symbol(sym);
                retroAudio.playTap();
              }}
              onInspectRequirement={handleInspectRequirement}
              onGoToRigs={() => {
                switchTab('rigs', 'restore');
                retroAudio.playTap();
              }}
            />
          </TabPane>
        )}

        {visitedTabs.table && (
          <TabPane active={activeTab === 'table'}>
            <PeriodicTableTab
              key={`table-${saveResetNonce}`}
              state={state}
              isActive={activeTab === 'table'}
              onInspectElement={handleInspectElement}
              onInspectPeriod8={(sym) => {
                setSelectedPeriod8Symbol(sym);
                retroAudio.playTap();
              }}
              onOpenPeriod8Lab={() => {
                setTownSectionFocus({ section: 'period8', nonce: Date.now() });
                switchTab('town', 'top');
                retroAudio.playTap();
              }}
            />
          </TabPane>
        )}

        {visitedTabs.market && (
          <TabPane active={activeTab === 'market'}>
            <MarketTab
              key={`market-${saveResetNonce}`}
              state={state}
              nowMs={nowMs}
              onSell={handleSellElement}
              onCompleteContract={handleCompleteContract}
              onInspectElement={handleInspectElement}
              onInspectRequirement={handleInspectRequirement}
              onInspectCompound={handleInspectCompound}
            />
          </TabPane>
        )}

        {visitedTabs.menu && (
          <TabPane active={activeTab === 'menu'}>
            <MenuTab
              key={`menu-${saveResetNonce}`}
              state={state}
              canInstallPwa={Boolean(installPrompt)}
              onInstallPwa={handleInstallPwa}
              onToggleSound={handleToggleSound}
              onToggleScanlines={handleToggleScanlines}
              onImportSave={handleImportSave}
              onResetSave={handleResetSave}
            />
          </TabPane>
        )}
      </main>

      {/* Intuitive 6-Tab Physical Folder-Tab Bottom Dock */}
      <nav aria-label="Primary Navigation" className="fixed bottom-0 inset-x-0 z-30 folder-dock">
        <div className="max-w-2xl mx-auto grid grid-cols-6 gap-0.5 sm:gap-1 px-1 sm:px-1.5 pt-1 items-end">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'shop') setShopFocus(null);
                  if (tab.id === 'rigs') setRigFocus(null);
                  switchTab(tab.id, 'restore');
                  retroAudio.playTap();
                }}
                aria-current={active ? 'page' : undefined}
                className={`folder-tab ${active ? 'folder-tab-active' : 'folder-tab-inactive'}`}
              >
                {tab.icon}
                <span className="font-pixel text-[6px] sm:text-[8px] leading-none tracking-tight">
                  {tab.label}
                </span>
                {tab.badge > 0 && (
                  <span
                    className={`absolute -top-2 right-0.5 px-1 py-0.5 border-2 border-[#182028] font-pixel text-[6px] leading-none ${tab.badgeColor}`}
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {inspectedSymbol && (
        <ElementModal
          symbol={inspectedSymbol}
          state={state}
          onSell={handleSellElement}
          onJumpToOwnedRig={handleJumpToOwnedRig}
          onJumpToBuyRig={handleJumpToBuyRig}
          onClose={() => setInspectedSymbol(null)}
        />
      )}

      {selectedPeriod8Symbol && (
        <Period8Modal
          symbol={selectedPeriod8Symbol}
          state={state}
          onClose={() => setSelectedPeriod8Symbol(null)}
          onSynthesize={handleSynthesizePeriod8}
          onVentCore={handleVentCore}
          onInspectElement={handleInspectRequirement}
          onInspectCompound={handleInspectCompound}
          onInspectPeriod8={(sym) => {
            setSelectedPeriod8Symbol(sym);
            retroAudio.playTap();
          }}
        />
      )}

      {offlineReport && (
        <OfflineModal report={offlineReport} onClose={() => setOfflineReport(null)} />
      )}

      {celebrationPhase && (
        <CompletionCelebration
          key={celebrationRunId}
          state={state}
          phase={celebrationPhase}
          onReplayFireworks={() => startCompletionCelebration(true)}
          onClose={() => setCelebrationPhase(null)}
        />
      )}
    </div>
  );
}

export default App;
