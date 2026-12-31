import { ELEMENT_BY_SYMBOL, TOTAL_ELEMENTS } from '../data/elements';
import { MEGA_PROJECT_BY_ID, PERIOD8_BY_SYMBOL, TROPHY_BY_ID } from '../data/endgameConfig';
import { COMPOUND_BY_ID, LANDMARK_BY_ID } from '../data/foundryConfig';
import { SITE_BY_ID, UPGRADE_BY_ID } from '../data/gameConfig';
import {
  getAcceleratorCoolingPerSec,
  getAcceleratorHeatGenPerSec,
  getMaxPowerMW,
  getPeriod8DiscoveredCount,
  getRigActiveModules,
  getRigAutoSellProfitPerMin,
  getRigAutoSellThreshold,
  getRigLevelHeatFactor,
  getRigLevelPowerFactor,
  getRigModuleSlotCount,
  getRigModulesBonusPowerMW,
  getTotalMegaProjectStages,
  getUsedPowerMW,
  isAcceleratorSite,
  isAcceleratorThermalSweetSpot,
} from '../engine/gameEngine';
import type {
  CompoundId,
  GameState,
  LandmarkId,
  MegaProjectId,
  Period8Symbol,
  SiteId,
  TrophyId,
  UpgradeId,
} from '../types/game';
import { formatCash, formatCount, formatDuration } from './format';

export type LogSeverity = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';
export type LogType = 'user_action' | 'debug' | 'error' | 'lifecycle';

export type PlayerHistoryCategory = 'rigs' | 'town' | 'market' | 'discovery' | 'system';

export interface PlayerHistoryEntry {
  id: string;
  ts: string;
  category: PlayerHistoryCategory;
  event: string;
  title: string;
  detail?: string;
}

export interface GameSnapshot {
  discovered: number;
  period8Discovered: number;
  cash: number;
  totalCashEarned: number;
  autoSellCashPerMin: number;
  autoSellingRigs: number;
  stockingRigs: number;
  rigs: number;
  equippedModules: number;
  totalModuleSlots: number;
  usedMW: number;
  maxMW: number;
  batteryBonusMW: number;
  powerOverload: boolean;
  acceleratorHeat: number;
  heatGen: number;
  heatCool: number;
  overheated: boolean;
  inSweetSpot: boolean;
  landmarks: number;
  megaProjectStages: number;
  trophies: number;
  reputation: number;
  contractsCompleted: number;
  compoundsCrafted: number;
  playTimeSec: number;
}

interface QueuedTelemetryEvent {
  ts: string;
  runId?: string;
  severity: LogSeverity;
  logType: LogType;
  event: string;
  message: string;
  gameSnapshot?: GameSnapshot;
  details?: Record<string, unknown>;
}

const CLIENT_ID_STORAGE_KEY = 'mendeleev_client_id_v1';
const PLAYER_HISTORY_STORAGE_KEY = 'mendeleev_player_history_v1';
const MAX_PLAYER_HISTORY_ENTRIES = 150;
const TELEMETRY_ENDPOINT = '/api/telemetry';
const FLUSH_INTERVAL_MS = 4000;
const FLUSH_BATCH_THRESHOLD = 12;
const MAX_QUEUE_SIZE = 100;

function randomId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    }
  } catch {
    // fallback below
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const fresh = randomId('c');
    localStorage.setItem(CLIENT_ID_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return randomId('c');
  }
}

function loadPlayerHistory(): PlayerHistoryEntry[] {
  try {
    const raw = localStorage.getItem(PLAYER_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PlayerHistoryEntry =>
          item &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.ts === 'string' &&
          typeof item.category === 'string' &&
          typeof item.event === 'string' &&
          typeof item.title === 'string'
      )
      .slice(0, MAX_PLAYER_HISTORY_ENTRIES);
  } catch {
    return [];
  }
}

function savePlayerHistory(entries: PlayerHistoryEntry[]): void {
  try {
    localStorage.setItem(
      PLAYER_HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_PLAYER_HISTORY_ENTRIES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

function getSiteLabel(siteId: unknown): string {
  if (typeof siteId === 'string' && siteId in SITE_BY_ID) {
    return SITE_BY_ID[siteId as SiteId].shortName;
  }
  return 'Rig';
}

function getElementLabel(symbol: unknown): string {
  if (typeof symbol === 'string' && symbol in ELEMENT_BY_SYMBOL) {
    const el = ELEMENT_BY_SYMBOL[symbol];
    return `${el.symbol} (${el.name})`;
  }
  return typeof symbol === 'string' ? symbol : 'Element';
}

function formatPlayerHistoryEntry(
  event: string,
  details?: Record<string, unknown>
): Omit<PlayerHistoryEntry, 'id' | 'ts' | 'event'> | null {
  const d = details ?? {};
  switch (event) {
    case 'buy_rig': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      return {
        category: 'rigs',
        title: `Commissioned ${siteLabel}${rigNum}`,
        detail: `Mining target: ${getElementLabel(d.targetSymbol)}`,
      };
    }
    case 'sell_rig': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const refundCash = typeof d.refundCash === 'number' ? d.refundCash : 0;
      const returnedMods = typeof d.returnedModules === 'number' ? d.returnedModules : 0;
      const modNote =
        returnedMods > 0
          ? ` • Returned ${returnedMods} module${returnedMods === 1 ? '' : 's'} to Foundry`
          : '';
      return {
        category: 'rigs',
        title: `Sold ${siteLabel}${rigNum} (${getElementLabel(d.targetSymbol)})`,
        detail: `Refunded +${formatCash(refundCash)}${modNote}`,
      };
    }
    case 'level_up_rig': {
      const siteId = typeof d.siteId === 'string' ? (d.siteId as SiteId) : null;
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const newLevel = typeof d.newLevel === 'number' ? d.newLevel : 2;
      const mwCut = Math.round((1 - getRigLevelPowerFactor(newLevel)) * 100);
      const parts = [`-${mwCut}% Base MW`];
      if (siteId && isAcceleratorSite(siteId)) {
        const heatCut = Math.round((1 - getRigLevelHeatFactor(newLevel)) * 100);
        parts.push(`-${heatCut}% Heat`);
      }
      if (newLevel === 3 || newLevel === 5) {
        const slots = typeof d.moduleSlots === 'number' ? d.moduleSlots : newLevel === 5 ? 3 : 2;
        parts.push(`Unlocked Foundry Slot #${slots}`);
      }
      return {
        category: 'rigs',
        title: `Upgraded ${siteLabel}${rigNum} → Lv.${newLevel}`,
        detail: parts.join(' • '),
      };
    }
    case 'boost_rig': {
      const siteLabel = getSiteLabel(d.siteId);
      const sym = typeof d.targetSymbol === 'string' ? d.targetSymbol : '';
      const costPaid = typeof d.costPaid === 'number' ? d.costPaid : 0;
      const harvested = Boolean(d.harvested);
      const parts: string[] = [];
      if (sym) parts.push(`Mining ${sym}`);
      if (costPaid > 0) parts.push(`Paid ${formatCash(costPaid)}`);
      if (harvested) parts.push('Harvested!');
      return {
        category: 'rigs',
        title: `Boosted ${siteLabel}`,
        detail: parts.join(' • ') || undefined,
      };
    }
    case 'vent_accelerator_heat': {
      const siteLabel = getSiteLabel(d.siteId);
      const costPaid = typeof d.costPaid === 'number' ? d.costPaid : 0;
      return {
        category: 'rigs',
        title: `Vented Cyclotron Core Heat`,
        detail: costPaid > 0 ? `${siteLabel} • Paid ${formatCash(costPaid)}` : siteLabel,
      };
    }
    case 'select_rig_target': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const toSym = typeof d.to === 'string' ? d.to : '';
      const fromSym = typeof d.from === 'string' ? d.from : '';
      const toName = toSym && ELEMENT_BY_SYMBOL[toSym] ? ELEMENT_BY_SYMBOL[toSym].name : toSym;
      return {
        category: 'rigs',
        title: `Retargeted ${siteLabel}${rigNum} → ${toSym}`,
        detail: fromSym ? `Switched from ${fromSym} to ${toName}` : `Locked onto ${toName}`,
      };
    }
    case 'toggle_rig_auto_sell': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const autoSell = Boolean(d.autoSell);
      const sym = typeof d.targetSymbol === 'string' ? d.targetSymbol : 'elements';
      const threshold = typeof d.threshold === 'number' ? d.threshold : 0;
      return {
        category: 'rigs',
        title: `${siteLabel}${rigNum} Auto-Sell ${autoSell ? 'ON' : 'OFF'}`,
        detail: autoSell
          ? threshold > 0
            ? `Keep ${formatCount(threshold)} ${sym}, auto-sell surplus`
            : `Auto-sell mined ${sym} immediately`
          : `Stockpiling mined ${sym}`,
      };
    }
    case 'set_rig_auto_sell_threshold': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const sym = typeof d.targetSymbol === 'string' ? d.targetSymbol : '';
      const threshold = typeof d.threshold === 'number' ? d.threshold : 0;
      return {
        category: 'rigs',
        title: `Set ${siteLabel}${rigNum} Reserve → ${formatCount(threshold)}`,
        detail: sym ? `Auto-sell ${sym} above ${formatCount(threshold)} stockpile` : undefined,
      };
    }
    case 'equip_rig_module': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const slotNum = typeof d.slotIndex === 'number' ? d.slotIndex + 1 : 1;
      const compoundName =
        typeof d.moduleId === 'string' && d.moduleId in COMPOUND_BY_ID
          ? COMPOUND_BY_ID[d.moduleId as CompoundId].name
          : 'Module';
      return {
        category: 'rigs',
        title: `Equipped ${compoundName}`,
        detail: `${siteLabel}${rigNum} • Foundry Slot #${slotNum}`,
      };
    }
    case 'unequip_rig_module': {
      const siteLabel = getSiteLabel(d.siteId);
      const rigNum = typeof d.rigNumber === 'number' ? ` #${d.rigNumber}` : '';
      const slotNum = typeof d.slotIndex === 'number' ? d.slotIndex + 1 : 1;
      return {
        category: 'rigs',
        title: `Unequipped Foundry Slot #${slotNum}`,
        detail: `${siteLabel}${rigNum} • Returned to Foundry stock`,
      };
    }
    case 'buy_upgrade': {
      const upgradeId = typeof d.upgradeId === 'string' ? (d.upgradeId as UpgradeId) : null;
      const def = upgradeId && upgradeId in UPGRADE_BY_ID ? UPGRADE_BY_ID[upgradeId] : null;
      const newLevel = typeof d.newLevel === 'number' ? d.newLevel : 1;
      return {
        category: 'rigs',
        title: `Upgraded ${def ? def.name : 'Grid Utility'} → Lv.${newLevel}`,
        detail: def ? def.effectSummary(newLevel) : 'Grid & Utility upgrade',
      };
    }
    case 'craft_compound': {
      const compoundId = typeof d.compoundId === 'string' ? (d.compoundId as CompoundId) : null;
      const def = compoundId && compoundId in COMPOUND_BY_ID ? COMPOUND_BY_ID[compoundId] : null;
      const qty = typeof d.qty === 'number' ? d.qty : 1;
      return {
        category: 'town',
        title: `Crafted ${formatCount(qty)}× ${def ? def.name : 'Compound'}`,
        detail: def ? def.moduleEffect.summary : 'Elemental Foundry',
      };
    }
    case 'build_landmark': {
      const landmarkId = typeof d.landmarkId === 'string' ? (d.landmarkId as LandmarkId) : null;
      const def = landmarkId && landmarkId in LANDMARK_BY_ID ? LANDMARK_BY_ID[landmarkId] : null;
      const repEarned = typeof d.repEarned === 'number' ? d.repEarned : 0;
      const totalBuilt = typeof d.totalBuilt === 'number' ? d.totalBuilt : 0;
      return {
        category: 'town',
        title: `Built Landmark: ${def ? def.name : 'Civic Monument'}`,
        detail: `${def ? `${def.perkLabel} • ` : ''}+${repEarned} Rep (${totalBuilt}/8)`,
      };
    }
    case 'sell_element': {
      const qty = typeof d.qty === 'number' ? d.qty : 1;
      const earned = typeof d.earned === 'number' ? d.earned : 0;
      return {
        category: 'market',
        title: `Sold ${formatCount(qty)} ${getElementLabel(d.symbol)}`,
        detail: `Earned ${formatCash(earned)}`,
      };
    }
    case 'sell_compound': {
      const compoundId = typeof d.compoundId === 'string' ? (d.compoundId as CompoundId) : null;
      const def = compoundId && compoundId in COMPOUND_BY_ID ? COMPOUND_BY_ID[compoundId] : null;
      const qty = typeof d.qty === 'number' ? d.qty : 1;
      const earned = typeof d.earned === 'number' ? d.earned : 0;
      return {
        category: 'market',
        title: `Sold ${formatCount(qty)}× ${def ? def.name : 'Compound'}`,
        detail: `Earned ${formatCash(earned)}`,
      };
    }
    case 'complete_contract': {
      const title = typeof d.title === 'string' ? d.title : 'Municipal Contract';
      const cashEarned = typeof d.cashEarned === 'number' ? d.cashEarned : 0;
      const repEarned = typeof d.repEarned === 'number' ? d.repEarned : 0;
      return {
        category: 'market',
        title: `Delivered "${title}"`,
        detail: `+${formatCash(cashEarned)} • +${repEarned} Rep`,
      };
    }
    case 'element_discovered': {
      const symbols = Array.isArray(d.symbols)
        ? d.symbols.filter((s): s is string => typeof s === 'string')
        : [];
      const totalDiscovered = typeof d.totalDiscovered === 'number' ? d.totalDiscovered : 0;
      const bonusCash = typeof d.bonusCash === 'number' ? d.bonusCash : 0;
      const bonusPart = bonusCash > 0 ? `+${formatCash(bonusCash)} Bonus • ` : '';
      if (symbols.length === 1 && ELEMENT_BY_SYMBOL[symbols[0]]) {
        const el = ELEMENT_BY_SYMBOL[symbols[0]];
        return {
          category: 'discovery',
          title: `Discovered #${String(el.z).padStart(3, '0')} ${el.symbol} — ${el.name}`,
          detail: `${bonusPart}${totalDiscovered}/${TOTAL_ELEMENTS} Periodic Table`,
        };
      }
      const preview = symbols.slice(0, 4).join(', ');
      const extra = symbols.length > 4 ? ` +${symbols.length - 4} more` : '';
      return {
        category: 'discovery',
        title: `Discovered ${symbols.length || 1} Elements (${preview}${extra})`,
        detail: `${bonusPart}${totalDiscovered}/${TOTAL_ELEMENTS} Periodic Table`,
      };
    }
    case 'all_elements_completed': {
      return {
        category: 'discovery',
        title: `Completed All ${TOTAL_ELEMENTS}/${TOTAL_ELEMENTS} Elements!`,
        detail: 'Full Municipal Periodic Table Charter achieved',
      };
    }
    case 'build_mega_project': {
      const mpId = typeof d.projectId === 'string' ? (d.projectId as MegaProjectId) : null;
      const def = mpId ? MEGA_PROJECT_BY_ID[mpId] : null;
      const newStage = typeof d.newStage === 'number' ? d.newStage : 1;
      const repEarned = typeof d.repEarned === 'number' ? d.repEarned : 0;
      return {
        category: 'town',
        title: `Built ${def ? def.name : 'Mega-Project'} (Stage ${newStage}/4)`,
        detail: repEarned > 0 ? `+${repEarned} Rep` : undefined,
      };
    }
    case 'synthesize_period8': {
      const sym = typeof d.symbol === 'string' ? (d.symbol as Period8Symbol) : null;
      const def = sym ? PERIOD8_BY_SYMBOL[sym] : null;
      const isNew = Boolean(d.isNew);
      return {
        category: 'discovery',
        title: def
          ? `${isNew ? 'Discovered' : 'Synthesized'} #${def.z} ${def.symbol} — ${def.name}`
          : 'Synthesized Period 8 Atom',
        detail: def ? `${def.groupLabel} • Period 8 Island of Stability` : undefined,
      };
    }
    case 'trophy_unlocked': {
      const tid = typeof d.trophyId === 'string' ? (d.trophyId as TrophyId) : null;
      const def = tid ? TROPHY_BY_ID[tid] : null;
      return {
        category: 'town',
        title: `Accreditation Earned: ${def ? def.name : 'Municipal Trophy'}`,
        detail: def ? `+${def.reputationReward} Rep` : undefined,
      };
    }
    case 'offline_catchup': {
      const elapsedSec = typeof d.elapsedSec === 'number' ? d.elapsedSec : 0;
      const totalItems = typeof d.totalItems === 'number' ? d.totalItems : 0;
      const totalCashEarned = typeof d.totalCashEarned === 'number' ? d.totalCashEarned : 0;
      if (elapsedSec < 60 || (totalItems <= 0 && totalCashEarned <= 0)) {
        return null;
      }
      const cashPart = totalCashEarned > 0 ? ` • +${formatCash(totalCashEarned)}` : '';
      return {
        category: 'system',
        title: `Offline Shift (${formatDuration(elapsedSec)})`,
        detail: `Mined ${formatCount(totalItems)} elements${cashPart}`,
      };
    }
    case 'save_import': {
      const discovered = typeof d.discovered === 'number' ? d.discovered : 0;
      const rigs = typeof d.rigs === 'number' ? d.rigs : 0;
      return {
        category: 'system',
        title: 'Imported Save Archive',
        detail: `${discovered}/${TOTAL_ELEMENTS} elements • ${rigs} active rigs`,
      };
    }
    case 'save_export': {
      const bytes = typeof d.bytes === 'number' ? d.bytes : 0;
      return {
        category: 'system',
        title: 'Exported Save Archive',
        detail: bytes > 0 ? `${formatCount(bytes)} bytes copied` : undefined,
      };
    }
    case 'save_reset': {
      return {
        category: 'system',
        title: 'Started Fresh Municipal Charter',
        detail: 'Previous save data cleared',
      };
    }
    default:
      return null;
  }
}

export function buildGameSnapshot(state: GameState): GameSnapshot {
  const usedMW = getUsedPowerMW(state);
  const maxMW = getMaxPowerMW(state);
  let autoSellCashPerMin = 0;
  let autoSellingRigs = 0;
  let stockingRigs = 0;
  let equippedModules = 0;
  let totalModuleSlots = 0;

  for (const rig of state.rigs) {
    const activeMods = getRigActiveModules(rig);
    equippedModules += activeMods.length;
    totalModuleSlots += getRigModuleSlotCount(rig.level);
    const profit = getRigAutoSellProfitPerMin(state, rig);
    if (profit > 0) {
      autoSellCashPerMin += profit;
      autoSellingRigs += 1;
    } else if (rig.autoSell) {
      const thresh = getRigAutoSellThreshold(rig);
      const stock = state.inventory[rig.targetSymbol] ?? 0;
      if (thresh > 0 && stock < thresh) {
        stockingRigs += 1;
      }
    }
  }

  return {
    discovered: state.discovered.length,
    period8Discovered: getPeriod8DiscoveredCount(state),
    cash: Math.round(state.cash),
    totalCashEarned: Math.round(state.stats.totalCashEarned),
    autoSellCashPerMin: Math.round(autoSellCashPerMin),
    autoSellingRigs,
    stockingRigs,
    rigs: state.rigs.length,
    equippedModules,
    totalModuleSlots,
    usedMW,
    maxMW,
    batteryBonusMW: getRigModulesBonusPowerMW(state),
    powerOverload: usedMW > maxMW,
    acceleratorHeat: Math.round(state.acceleratorHeat),
    heatGen: Number(getAcceleratorHeatGenPerSec(state).toFixed(1)),
    heatCool: Number(getAcceleratorCoolingPerSec(state).toFixed(1)),
    overheated: Boolean(state.acceleratorOverheated),
    inSweetSpot: isAcceleratorThermalSweetSpot(state),
    landmarks: state.landmarks?.length ?? 0,
    megaProjectStages: getTotalMegaProjectStages(state),
    trophies: state.trophies?.length ?? 0,
    reputation: state.stats.reputation,
    contractsCompleted: state.stats.contractsCompleted,
    compoundsCrafted: state.stats.compoundsCrafted ?? 0,
    playTimeSec: Math.round(state.stats.playTimeSec),
  };
}

class TelemetryClient {
  private readonly clientId: string = getOrCreateClientId();
  private readonly sessionId: string = randomId('s');
  private queue: QueuedTelemetryEvent[] = [];
  private history: PlayerHistoryEntry[] = loadPlayerHistory();
  private historyListeners = new Set<(entries: PlayerHistoryEntry[]) => void>();
  private flushTimer: number | null = null;
  private flushing = false;
  private initialized = false;
  private getStateRef: (() => GameState | null) | null = null;
  private insideConsoleHook = false;

  private getMeta() {
    const standalone =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        Boolean((window.navigator as unknown as { standalone?: boolean }).standalone));
    const viewport =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined;
    const buildHash = typeof __BUILD_HASH__ !== 'undefined' ? __BUILD_HASH__ : 'dev';
    const runId = this.getStateRef?.()?.runId;
    return {
      clientId: this.clientId,
      sessionId: this.sessionId,
      ...(runId ? { runId } : {}),
      buildHash,
      viewport,
      standalone,
    };
  }

  public init(getState: () => GameState | null): () => void {
    this.getStateRef = getState;
    if (this.initialized || typeof window === 'undefined') {
      return () => {};
    }
    this.initialized = true;

    this.flushTimer = window.setInterval(() => {
      if (this.queue.length > 0) {
        void this.flush(false);
      }
    }, FLUSH_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        this.enqueue({
          severity: 'DEBUG',
          logType: 'lifecycle',
          event: 'session_background',
          message: '[lifecycle] session_background',
          state: this.getStateRef?.() ?? undefined,
        });
        void this.flush(true);
      }
    };

    const onPageHide = () => {
      void this.flush(true);
    };

    const onOnline = () => {
      if (this.queue.length > 0) {
        void this.flush(false);
      }
    };

    const onWindowError = (ev: ErrorEvent) => {
      this.logError(
        'window_error',
        ev.error || ev.message || 'Unknown window error',
        {
          filename: ev.filename,
          lineno: ev.lineno,
          colno: ev.colno,
        },
        this.getStateRef?.() ?? undefined
      );
    };

    const onUnhandledRejection = (ev: PromiseRejectionEvent) => {
      this.logError(
        'unhandled_rejection',
        ev.reason,
        undefined,
        this.getStateRef?.() ?? undefined
      );
    };

    // Forward console.warn and console.error as structured debug/error logs to Cloud Logging
    const origWarn = console.warn.bind(console);
    const origError = console.error.bind(console);

    console.warn = (...args: unknown[]) => {
      origWarn(...args);
      if (this.insideConsoleHook) return;
      this.insideConsoleHook = true;
      try {
        const text = args.map((a) => (typeof a === 'string' ? a : String(a))).join(' ').slice(0, 300);
        this.logDebug('console_warn', { text }, this.getStateRef?.() ?? undefined, 'WARNING');
      } finally {
        this.insideConsoleHook = false;
      }
    };

    console.error = (...args: unknown[]) => {
      origError(...args);
      if (this.insideConsoleHook) return;
      this.insideConsoleHook = true;
      try {
        const text = args.map((a) => (typeof a === 'string' ? a : String(a))).join(' ').slice(0, 300);
        this.enqueue({
          severity: 'ERROR',
          logType: 'error',
          event: 'console_error',
          message: `[error] console_error: ${text.slice(0, 140)}`,
          details: { text },
          state: this.getStateRef?.() ?? undefined,
        });
        void this.flush(false);
      } finally {
        this.insideConsoleHook = false;
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('online', onOnline);
    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);

    return () => {
      if (this.flushTimer !== null) {
        window.clearInterval(this.flushTimer);
        this.flushTimer = null;
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
      console.warn = origWarn;
      console.error = origError;
      this.initialized = false;
    };
  }

  private enqueue(opts: {
    severity: LogSeverity;
    logType: LogType;
    event: string;
    message?: string;
    details?: Record<string, unknown>;
    state?: GameState;
  }) {
    const effectiveState = opts.state ?? this.getStateRef?.() ?? undefined;
    const snap = effectiveState ? buildGameSnapshot(effectiveState) : undefined;
    const item: QueuedTelemetryEvent = {
      ts: new Date().toISOString(),
      ...(effectiveState?.runId ? { runId: effectiveState.runId } : {}),
      severity: opts.severity,
      logType: opts.logType,
      event: opts.event,
      message: opts.message ?? `[${opts.logType}] ${opts.event}`,
      gameSnapshot: snap,
      details: opts.details,
    };

    this.queue.push(item);
    if (this.queue.length > MAX_QUEUE_SIZE) {
      this.queue = this.queue.slice(this.queue.length - MAX_QUEUE_SIZE);
    }

    if (opts.severity === 'ERROR' || this.queue.length >= FLUSH_BATCH_THRESHOLD) {
      void this.flush(false);
    }
  }

  private notifyHistoryListeners(): void {
    const snapshot = this.history.slice();
    for (const listener of this.historyListeners) {
      try {
        listener(snapshot);
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  private recordHistory(event: string, details?: Record<string, unknown>): void {
    const formatted = formatPlayerHistoryEntry(event, details);
    if (!formatted) return;

    const nowIso = new Date().toISOString();
    const newest = this.history[0];
    // Coalesce rapid threshold adjustments on the same rig within 5 seconds
    if (
      event === 'set_rig_auto_sell_threshold' &&
      newest &&
      newest.event === 'set_rig_auto_sell_threshold' &&
      Date.now() - new Date(newest.ts).getTime() < 5000 &&
      newest.title.split('→')[0] === formatted.title.split('→')[0]
    ) {
      this.history = [
        { ...newest, ts: nowIso, title: formatted.title, detail: formatted.detail },
        ...this.history.slice(1),
      ];
    } else {
      const entry: PlayerHistoryEntry = {
        id: randomId('h'),
        ts: nowIso,
        event,
        ...formatted,
      };
      this.history = [entry, ...this.history].slice(0, MAX_PLAYER_HISTORY_ENTRIES);
    }

    savePlayerHistory(this.history);
    this.notifyHistoryListeners();
  }

  public getPlayerHistory(): PlayerHistoryEntry[] {
    return this.history.slice();
  }

  public clearPlayerHistory(): void {
    this.history = [];
    savePlayerHistory(this.history);
    this.notifyHistoryListeners();
  }

  public subscribePlayerHistory(listener: (entries: PlayerHistoryEntry[]) => void): () => void {
    this.historyListeners.add(listener);
    return () => {
      this.historyListeners.delete(listener);
    };
  }

  public logUserAction(
    event: string,
    details?: Record<string, unknown>,
    state?: GameState
  ) {
    this.recordHistory(event, details);
    const summaryPart = details
      ? Object.entries(details)
          .slice(0, 3)
          .map(([k, v]) => `${k}=${String(v)}`)
          .join(' ')
      : '';
    this.enqueue({
      severity: 'INFO',
      logType: 'user_action',
      event,
      message: summaryPart ? `[action] ${event} (${summaryPart})` : `[action] ${event}`,
      details,
      state: state ?? this.getStateRef?.() ?? undefined,
    });
  }

  public logDebug(
    event: string,
    details?: Record<string, unknown>,
    state?: GameState,
    severity: LogSeverity = 'DEBUG'
  ) {
    this.enqueue({
      severity,
      logType: 'debug',
      event,
      message: `[debug] ${event}`,
      details,
      state: state ?? this.getStateRef?.() ?? undefined,
    });
  }

  public logLifecycle(
    event: string,
    details?: Record<string, unknown>,
    state?: GameState
  ) {
    if (event === 'offline_catchup') {
      this.recordHistory(event, details);
    }
    this.enqueue({
      severity: 'INFO',
      logType: 'lifecycle',
      event,
      message: `[lifecycle] ${event}`,
      details,
      state: state ?? this.getStateRef?.() ?? undefined,
    });
  }

  public logError(
    event: string,
    error: unknown,
    details?: Record<string, unknown>,
    state?: GameState
  ) {
    const errMsg =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
        ? error
        : String(error);
    const stack = error instanceof Error && error.stack ? error.stack.slice(0, 400) : undefined;
    this.enqueue({
      severity: 'ERROR',
      logType: 'error',
      event,
      message: `[error] ${event}: ${errMsg.slice(0, 140)}`,
      details: {
        ...details,
        error: errMsg.slice(0, 300),
        ...(stack ? { stack } : {}),
      },
      state: state ?? this.getStateRef?.() ?? undefined,
    });
  }

  public async flush(useBeacon = false): Promise<void> {
    if (this.queue.length === 0) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (!useBeacon && this.flushing) return;

    const batch = this.queue.splice(0, 40);
    const body = JSON.stringify({
      ...this.getMeta(),
      events: batch,
    });

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      try {
        const blob = new Blob([body], { type: 'application/json' });
        const sent = navigator.sendBeacon(TELEMETRY_ENDPOINT, blob);
        if (!sent) {
          this.queue = [...batch, ...this.queue].slice(-MAX_QUEUE_SIZE);
        }
        return;
      } catch {
        // Fall through to keepalive fetch
      }
    }

    this.flushing = true;
    try {
      const resp = await fetch(TELEMETRY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
      if (!resp.ok && resp.status >= 500) {
        // Retry transient server errors later
        this.queue = [...batch, ...this.queue].slice(-MAX_QUEUE_SIZE);
      }
    } catch {
      // Offline / network hiccup — requeue bounded batch
      this.queue = [...batch, ...this.queue].slice(-MAX_QUEUE_SIZE);
    } finally {
      this.flushing = false;
    }
  }
}

export const telemetry = new TelemetryClient();
