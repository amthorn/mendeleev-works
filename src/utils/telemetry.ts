import {
  getAcceleratorCoolingPerSec,
  getAcceleratorHeatGenPerSec,
  getMaxPowerMW,
  getUsedPowerMW,
} from '../engine/gameEngine';
import type { GameState } from '../types/game';

export type LogSeverity = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';
export type LogType = 'user_action' | 'debug' | 'error' | 'lifecycle';

export interface GameSnapshot {
  discovered: number;
  cash: number;
  rigs: number;
  usedMW: number;
  maxMW: number;
  powerOverload: boolean;
  acceleratorHeat: number;
  heatGen: number;
  heatCool: number;
  overheated: boolean;
  landmarks: number;
  reputation: number;
  contractsCompleted: number;
  compoundsCrafted: number;
  playTimeSec: number;
}

interface QueuedTelemetryEvent {
  ts: string;
  severity: LogSeverity;
  logType: LogType;
  event: string;
  message: string;
  gameSnapshot?: GameSnapshot;
  details?: Record<string, unknown>;
}

const CLIENT_ID_STORAGE_KEY = 'mendeleev_client_id_v1';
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

export function buildGameSnapshot(state: GameState): GameSnapshot {
  const usedMW = getUsedPowerMW(state);
  const maxMW = getMaxPowerMW(state);
  return {
    discovered: state.discovered.length,
    cash: Math.round(state.cash),
    rigs: state.rigs.length,
    usedMW,
    maxMW,
    powerOverload: usedMW > maxMW,
    acceleratorHeat: Math.round(state.acceleratorHeat),
    heatGen: Number(getAcceleratorHeatGenPerSec(state).toFixed(1)),
    heatCool: Number(getAcceleratorCoolingPerSec(state).toFixed(1)),
    overheated: Boolean(state.acceleratorOverheated),
    landmarks: state.landmarks?.length ?? 0,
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
    return {
      clientId: this.clientId,
      sessionId: this.sessionId,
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
    const snap = opts.state ? buildGameSnapshot(opts.state) : undefined;
    const item: QueuedTelemetryEvent = {
      ts: new Date().toISOString(),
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

  public logUserAction(
    event: string,
    details?: Record<string, unknown>,
    state?: GameState
  ) {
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
