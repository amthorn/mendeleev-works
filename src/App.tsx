import { useCallback, useEffect, useRef, useState } from 'react';
import { CompletionCelebration } from './components/CompletionCelebration';
import { ElementModal } from './components/ElementModal';
import { MarketTab } from './components/MarketTab';
import { MenuTab } from './components/MenuTab';
import { OfflineModal } from './components/OfflineModal';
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
import { TownTab } from './components/TownTab';
import { WorksTab } from './components/WorksTab';
import { ELEMENT_BY_SYMBOL, TOTAL_ELEMENTS } from './data/elements';
import { COMPOUND_BY_ID, LANDMARKS, LANDMARK_BY_ID } from './data/foundryConfig';
import { SITES, SITE_BY_ID, UPGRADES, UPGRADE_BY_ID } from './data/gameConfig';
import {
  SAVE_STORAGE_KEY,
  boostRig,
  buildLandmark,
  buyNewRig,
  calculateOfflineProgress,
  canAffordCost,
  completeContract,
  craftCompound,
  createInitialState,
  equipRigModule,
  getEffectiveBuyRigCost,
  getMaxPowerMW,
  getRigLevelSpeedMultiplier,
  getRigsBySite,
  getUsedPowerMW,
  hasLandmark,
  isAcceleratorSite,
  levelUpRig,
  loadGameState,
  markCompletionCelebrated,
  mergeOfflineReports,
  parseAndValidateSave,
  purchaseUpgrade,
  saveGameState,
  sellCompound,
  sellElement,
  setRigAutoSellThreshold,
  setRigTargetElement,
  stepGame,
  toggleRigAutoSell,
} from './engine/gameEngine';
import type {
  CompoundId,
  GameState,
  LandmarkId,
  OfflineReport,
  SiteId,
  TabId,
  ToastNotice,
  UpgradeId,
} from './types/game';
import { retroAudio } from './utils/audio';
import { formatCash } from './utils/format';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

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
  const [townSectionFocus, setTownSectionFocus] = useState<{
    section: 'skyline' | 'foundry';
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
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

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
    }, 3200);
  }, []);

  const announceDiscoveries = useCallback(
    (symbols: string[], totalCount: number, bonusCash: number) => {
      if (symbols.length === 0) return;
      retroAudio.playDiscovery();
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

  // Core wall-clock simulation loop + mobile/PWA background resume catch-up
  useEffect(() => {
    const syncElapsed = () => {
      const now = Date.now();
      setNowMs(now);
      const elapsedSec = Math.max(0, (now - stateRef.current.lastTickAt) / 1000);
      if (elapsedSec < 0.2) return;

      if (elapsedSec >= 5) {
        // App was backgrounded, suspended, or throttled — catch up at 100% active rate
        const { nextState, report } = calculateOfflineProgress(stateRef.current, now);
        stateRef.current = nextState;
        setState(nextState);
        saveGameState(nextState);

        if (report?.shouldShowSummary) {
          setOfflineReport((prev) => (prev ? mergeOfflineReports(prev, report) : report));
          if (report.newDiscoveries.length > 0) retroAudio.playDiscovery();
          else if (report.totalCashEarned > 0) retroAudio.playCash();
        } else if (report && report.newDiscoveries.length > 0) {
          announceDiscoveries(
            report.newDiscoveries,
            nextState.discovered.length,
            report.discoveryBonusEarned
          );
        }
        return;
      }

      const res = stepGame(stateRef.current, elapsedSec, now);
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);

      if (res.newDiscoveries.length > 0) {
        announceDiscoveries(
          res.newDiscoveries,
          res.nextState.discovered.length,
          res.discoveryBonusEarned
        );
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
  }, [announceDiscoveries]);

  const handleBoostRig = useCallback(
    (rigId: string) => {
      const rig = stateRef.current.rigs.find((r) => r.id === rigId);
      const wasOverheated =
        Boolean(rig && isAcceleratorSite(rig.siteId)) && stateRef.current.acceleratorOverheated;
      const res = boostRig(stateRef.current, rigId);
      if (res.insufficientCash) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);

      if (wasOverheated) {
        retroAudio.playVent();
      } else if (res.newDiscoveries.length > 0) {
        announceDiscoveries(
          res.newDiscoveries,
          res.nextState.discovered.length,
          res.discoveryBonusEarned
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

  const handleSelectRigTarget = useCallback(
    (rigId: string, symbol: string) => {
      const next = setRigTargetElement(stateRef.current, rigId, symbol);
      if (!next) {
        retroAudio.playError();
        return;
      }
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      retroAudio.playTap();
      const rig = next.rigs.find((r) => r.id === rigId);
      const el = ELEMENT_BY_SYMBOL[symbol];
      if (rig && el) {
        const site = SITE_BY_ID[rig.siteId];
        pushToast({
          kind: 'info',
          title: `${site.shortName} #${rig.rigNumber} → Mining ${el.symbol}`,
          subtitle: `Locked strictly onto ${el.name} seam.`,
        });
      }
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
  }, []);

  const handleLevelUpRig = useCallback(
    (rigId: string) => {
      const next = levelUpRig(stateRef.current, rigId);
      if (!next) {
        retroAudio.playError();
        return;
      }
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const rig = next.rigs.find((r) => r.id === rigId);
      if (rig) {
        const site = SITE_BY_ID[rig.siteId];
        const speedMult = getRigLevelSpeedMultiplier(rig.level);
        pushToast({
          kind: 'upgrade',
          title: `${site.shortName} #${rig.rigNumber} → Lv.${rig.level}!`,
          subtitle: `Extraction speed boosted to ${speedMult.toFixed(2)}x.`,
        });
      }
    },
    [pushToast]
  );

  const handleBuyRig = useCallback(
    (siteId: SiteId, initialTarget: string) => {
      const res = buyNewRig(stateRef.current, siteId, initialTarget);
      if (!res) {
        retroAudio.playError();
        return;
      }
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playUpgrade();
      const site = SITE_BY_ID[siteId];
      pushToast({
        kind: 'upgrade',
        title: `${site.shortName} #${res.newRig.rigNumber} commissioned!`,
        subtitle: `Assigned to mine ${res.newRig.targetSymbol} (${ELEMENT_BY_SYMBOL[res.newRig.targetSymbol].name}).`,
      });
    },
    [pushToast]
  );

  const handleBuyUpgrade = useCallback(
    (upgradeId: UpgradeId) => {
      const next = purchaseUpgrade(stateRef.current, upgradeId);
      if (!next) {
        retroAudio.playError();
        return;
      }
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const def = UPGRADE_BY_ID[upgradeId];
      pushToast({
        kind: 'upgrade',
        title: `${def.name} Lv.${next.upgrades[upgradeId]}`,
        subtitle: def.effectSummary(next.upgrades[upgradeId]),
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
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCash();
      pushToast({
        kind: 'cash',
        title: `Sold ${res.sold} ${symbol} for ${formatCash(res.earned)}`,
      });
    },
    [pushToast]
  );

  const handleCompleteContract = useCallback(
    (contractId: string) => {
      const res = completeContract(stateRef.current, contractId);
      if (!res) {
        retroAudio.playError();
        return;
      }
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playContract();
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
      return next;
    });
  }, []);

  const handleToggleScanlines = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, scanlinesEnabled: !prev.scanlinesEnabled };
      saveGameState(next);
      return next;
    });
  }, []);

  const handleImportSave = useCallback((rawJson: string): boolean => {
    const parsed = parseAndValidateSave(rawJson);
    if (!parsed) {
      retroAudio.playError();
      return false;
    }
    const refreshed = { ...parsed, lastTickAt: Date.now() };
    setState(refreshed);
    saveGameState(refreshed);
    retroAudio.playUpgrade();
    return true;
  }, []);

  const handleResetSave = useCallback(() => {
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = createInitialState(Date.now());
    setState(fresh);
    saveGameState(fresh);
    setOfflineReport(null);
    setActiveTab('rigs');
    retroAudio.playTap();
  }, []);

  const handleInstallPwa = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }, [installPrompt]);

  const handleJumpToBuyRig = useCallback((siteId: SiteId, symbol: string) => {
    setInspectedSymbol(null);
    setShopFocus({ siteId, symbol, nonce: Date.now() });
    setActiveTab('shop');
    retroAudio.playTap();
  }, []);

  const handleJumpToOwnedRig = useCallback((rigId: string, siteId: SiteId) => {
    setInspectedSymbol(null);
    setRigFocus({ rigId, siteId, nonce: Date.now() });
    setActiveTab('rigs');
    retroAudio.playTap();
  }, []);

  const handleClearShopFocus = useCallback(() => {
    setShopFocus(null);
  }, []);

  const handleClearRigFocus = useCallback(() => {
    setRigFocus(null);
  }, []);

  const handleInspectRequirement = useCallback((symbol: string) => {
    setActiveTab('table');
    setInspectedSymbol(symbol);
    retroAudio.playTap();
  }, []);

  const handleGoToFoundry = useCallback(() => {
    setTownSectionFocus({ section: 'foundry', nonce: Date.now() });
    setActiveTab('town');
    retroAudio.playTap();
  }, []);

  const handleCraftCompound = useCallback(
    (compoundId: CompoundId, qty: number) => {
      const res = craftCompound(stateRef.current, compoundId, qty);
      if (!res) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playCraft();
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
    (rigId: string, moduleId: CompoundId | null) => {
      const next = equipRigModule(stateRef.current, rigId, moduleId);
      if (!next) {
        retroAudio.playError();
        return;
      }
      stateRef.current = next;
      setState(next);
      saveGameState(next);
      retroAudio.playUpgrade();
      const rig = next.rigs.find((r) => r.id === rigId);
      if (rig) {
        const site = SITE_BY_ID[rig.siteId];
        if (moduleId) {
          const def = COMPOUND_BY_ID[moduleId];
          pushToast({
            kind: 'upgrade',
            title: `Installed ${def.name}`,
            subtitle: `${site.shortName} #${rig.rigNumber}: ${def.moduleEffect.summary}`,
          });
        } else {
          pushToast({
            kind: 'info',
            title: `Module Unequipped`,
            subtitle: `Returned to Foundry stockpile`,
          });
        }
      }
    },
    [pushToast]
  );

  const handleBuildLandmark = useCallback(
    (landmarkId: LandmarkId) => {
      const res = buildLandmark(stateRef.current, landmarkId);
      if (!res) {
        retroAudio.playError();
        return;
      }
      stateRef.current = res.nextState;
      setState(res.nextState);
      saveGameState(res.nextState);
      retroAudio.playLandmark();
      const def = LANDMARK_BY_ID[landmarkId];
      pushToast({
        kind: 'discovery',
        title: `LANDMARK BUILT: ${def.name}!`,
        subtitle: `${def.perkLabel} • +${res.repEarned} Rep`,
      });
    },
    [pushToast]
  );

  const startCompletionCelebration = useCallback(() => {
    setCelebrationRunId((n) => n + 1);
    setCelebrationPhase('fireworks');
    retroAudio.playCompletionFanfare();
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
    c.requirements.every((r) => (state.inventory[r.symbol] ?? 0) >= r.amount)
  ).length;

  const readyLandmarksCount = LANDMARKS.filter(
    (l) => !hasLandmark(state, l.id) && canAffordCost(state, l.cost)
  ).length;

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
      icon: <TabRigsIcon className="w-5 h-5" />,
      badge: state.rigs.length,
      badgeColor: 'bg-[#2968b8] text-white',
    },
    {
      id: 'shop',
      label: 'SHOP',
      icon: <TabShopIcon className="w-5 h-5" />,
      badge: affordableShopTotal,
      badgeColor: 'bg-[#38c958] text-[#0b2412]',
    },
    {
      id: 'town',
      label: 'TOWN',
      icon: <TabTownIcon className="w-5 h-5" />,
      badge: readyLandmarksCount,
      badgeColor: 'bg-[#ffe066] text-[#211604]',
    },
    {
      id: 'table',
      label: 'TABLE',
      icon: <TabTableIcon className="w-5 h-5" />,
      badge: 0,
      badgeColor: '',
    },
    {
      id: 'market',
      label: 'MARKET',
      icon: <TabMarketIcon className="w-5 h-5" />,
      badge: readyContractsCount,
      badgeColor: 'bg-[#ffe066] text-[#211604]',
    },
    {
      id: 'menu',
      label: 'MENU',
      icon: <TabMenuIcon className="w-5 h-5" />,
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
              onClick={() => setActiveTab('table')}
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
              className={`px-3 py-2 border-3 border-[#182028] shadow-[0_4px_0_#0d151e] animate-pop ${
                t.kind === 'discovery'
                  ? 'bg-[#d8f5de] text-[#0b2412]'
                  : t.kind === 'cash'
                  ? 'bg-[#fff5cc] text-[#211604]'
                  : 'bg-[#f8f7ee] text-[#182028]'
              }`}
            >
              <div className="font-pixel text-[9px] leading-snug">▶ {t.title}</div>
              {t.subtitle && <div className="text-sm opacity-90">{t.subtitle}</div>}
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
              onClick={startCompletionCelebration}
              className="retro-btn retro-btn-gold px-3 py-1 text-[7px]"
            >
              🎆 REPLAY FIREWORKS &amp; TROPHY
            </button>
          </div>
        )}

        {(activeTab === 'rigs' || activeTab === 'shop') && (
          <WorksTab
            mode={activeTab}
            state={state}
            shopFocus={shopFocus}
            rigFocus={rigFocus}
            onClearShopFocus={handleClearShopFocus}
            onClearRigFocus={handleClearRigFocus}
            onGoToShop={() => {
              setActiveTab('shop');
              retroAudio.playTap();
            }}
            onGoToRigs={() => {
              setActiveTab('rigs');
            }}
            onGoToFoundry={handleGoToFoundry}
            onBoostRig={handleBoostRig}
            onSelectRigTarget={handleSelectRigTarget}
            onToggleRigAutoSell={handleToggleRigAutoSell}
            onSetRigAutoSellThreshold={handleSetRigAutoSellThreshold}
            onEquipRigModule={handleEquipRigModule}
            onLevelUpRig={handleLevelUpRig}
            onBuyRig={handleBuyRig}
            onBuyUpgrade={handleBuyUpgrade}
            onInspectElement={setInspectedSymbol}
            onInspectRequirement={handleInspectRequirement}
          />
        )}

        {activeTab === 'town' && (
          <TownTab
            state={state}
            sectionFocus={townSectionFocus}
            onCraftCompound={handleCraftCompound}
            onSellCompound={handleSellCompound}
            onBuildLandmark={handleBuildLandmark}
            onInspectRequirement={handleInspectRequirement}
            onGoToRigs={() => {
              setActiveTab('rigs');
              retroAudio.playTap();
            }}
          />
        )}

        {activeTab === 'table' && (
          <PeriodicTableTab state={state} onInspectElement={setInspectedSymbol} />
        )}

        {activeTab === 'market' && (
          <MarketTab
            state={state}
            nowMs={nowMs}
            onSell={handleSellElement}
            onCompleteContract={handleCompleteContract}
            onInspectElement={setInspectedSymbol}
            onInspectRequirement={handleInspectRequirement}
          />
        )}

        {activeTab === 'menu' && (
          <MenuTab
            state={state}
            canInstallPwa={Boolean(installPrompt)}
            onInstallPwa={handleInstallPwa}
            onToggleSound={handleToggleSound}
            onToggleScanlines={handleToggleScanlines}
            onImportSave={handleImportSave}
            onResetSave={handleResetSave}
          />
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
                  setActiveTab(tab.id);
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

      {offlineReport && (
        <OfflineModal report={offlineReport} onClose={() => setOfflineReport(null)} />
      )}

      {celebrationPhase && (
        <CompletionCelebration
          key={celebrationRunId}
          state={state}
          phase={celebrationPhase}
          onReplayFireworks={startCompletionCelebration}
          onClose={() => setCelebrationPhase(null)}
        />
      )}
    </div>
  );
}

export default App;
