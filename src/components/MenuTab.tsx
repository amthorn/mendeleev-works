import { useEffect, useMemo, useState } from 'react';
import { TOTAL_ELEMENTS } from '../data/elements';
import { getRankForReputation } from '../data/gameConfig';
import type { GameState } from '../types/game';
import { formatCash, formatCount, formatDuration } from '../utils/format';
import {
  telemetry,
  type PlayerHistoryCategory,
  type PlayerHistoryEntry,
} from '../utils/telemetry';

type HistoryFilter = 'all' | PlayerHistoryCategory;

const HISTORY_FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'rigs', label: 'RIGS' },
  { id: 'town', label: 'TOWN' },
  { id: 'market', label: 'MKT' },
  { id: 'discovery', label: 'NEW!' },
  { id: 'system', label: 'SYS' },
];

const CATEGORY_BADGE: Record<
  PlayerHistoryCategory,
  { label: string; className: string }
> = {
  rigs: {
    label: 'RIG',
    className: 'bg-[#1f4f85] border-[#66a8f0] text-[#dceeff]',
  },
  town: {
    label: 'TOWN',
    className: 'bg-[#4f3287] border-[#a585f0] text-[#ece2ff]',
  },
  market: {
    label: 'MKT',
    className: 'bg-[#7d5210] border-[#f2be49] text-[#fff0c2]',
  },
  discovery: {
    label: 'NEW!',
    className: 'bg-[#166630] border-[#4ce07a] text-[#d6ffe2]',
  },
  system: {
    label: 'SYS',
    className: 'bg-[#364759] border-[#8aa0b8] text-[#dce7f2]',
  },
};

function formatHistoryTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const now = new Date();
  const isSameDay =
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate();
  if (isSameDay) {
    return dt.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    });
  }
  return dt.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

interface MenuTabProps {
  state: GameState;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onToggleSound: () => void;
  onToggleScanlines: () => void;
  onImportSave: (rawJson: string) => boolean;
  onResetSave: () => void;
}

export function MenuTab({
  state,
  canInstallPwa,
  onInstallPwa,
  onToggleSound,
  onToggleScanlines,
  onImportSave,
  onResetSave,
}: MenuTabProps) {
  const [exportText, setExportText] = useState<string>('');
  const [importText, setImportText] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [history, setHistory] = useState<PlayerHistoryEntry[]>(() =>
    telemetry.getPlayerHistory()
  );
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [confirmClearLog, setConfirmClearLog] = useState(false);

  useEffect(() => {
    setHistory(telemetry.getPlayerHistory());
    return telemetry.subscribePlayerHistory((entries) => {
      setHistory(entries);
    });
  }, []);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return history;
    return history.filter((entry) => entry.category === historyFilter);
  }, [history, historyFilter]);

  const rank = getRankForReputation(state.stats.reputation);
  const formattedDeployTime = (() => {
    const parsed = new Date(__BUILD_TIME__);
    if (Number.isNaN(parsed.getTime())) return __BUILD_TIME__;
    return parsed.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  })();

  const handleExport = async () => {
    const serialized = JSON.stringify(state);
    setExportText(serialized);
    telemetry.logUserAction('save_export', { bytes: serialized.length }, state);
    try {
      await navigator.clipboard.writeText(serialized);
      setStatusMsg('Save JSON copied to clipboard!');
    } catch {
      setStatusMsg('Save JSON generated below — select & copy it.');
    }
  };

  const handleImport = () => {
    if (!importText.trim()) {
      setStatusMsg('Paste a valid JSON save string first.');
      return;
    }
    const ok = onImportSave(importText.trim());
    if (ok) {
      setImportText('');
      setStatusMsg('Save imported & loaded successfully!');
    } else {
      setStatusMsg('Invalid save JSON — please verify the full string.');
    }
  };

  return (
    <div className="space-y-3 pb-4">
      {/* Build Hash & Deployment Timestamp (Upper-Right Corner) */}
      <div className="flex justify-end">
        <div
          className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#182330] border-2 border-[#182028] shadow-[2px_2px_0_#0d151e] text-[#d5e3f2]"
          title={`Build #${__BUILD_HASH__} • Deployed ${__BUILD_TIME__}`}
        >
          <span className="font-pixel text-[7px] text-[#ffe066]">
            #{__BUILD_HASH__}
          </span>
          <span className="text-xs text-[#7c92a8]">•</span>
          <span className="text-xs text-[#d5e3f2] font-mono">
            {formattedDeployTime}
          </span>
        </div>
      </div>

      {/* Municipal Ledger & Stats */}
      <div className="retro-box p-3 space-y-2.5">
        <div className="border-b-2 border-[#182028] pb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
              MUNICIPAL LEDGER
            </h2>
            <div className="text-lg font-bold text-[#2968b8]">{rank.title}</div>
          </div>
          <div className="text-right">
            <div className="font-pixel text-xs text-[#182028]">
              {state.discovered.length}/{TOTAL_ELEMENTS}
            </div>
            <div className="text-sm text-[#506070]">
              {state.rigs.length} Active Rig{state.rigs.length === 1 ? '' : 's'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">TOTAL CASH EARNED</div>
            <div className="text-xl font-bold text-[#99610b] mt-0.5">
              {formatCash(state.stats.totalCashEarned)}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">ELEMENTS SOLD</div>
            <div className="text-xl font-bold text-[#1c8a3b] mt-0.5">
              {formatCount(state.stats.totalElementsSold)}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">CONTRACTS DONE</div>
            <div className="text-xl font-bold text-[#182028] mt-0.5">
              {state.stats.contractsCompleted}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">PLAY TIME</div>
            <div className="text-xl font-bold text-[#182028] mt-0.5">
              {formatDuration(state.stats.playTimeSec)}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">TOTAL HARVESTS</div>
            <div className="text-xl font-bold text-[#182028] mt-0.5">
              {formatCount(state.stats.totalHarvests)}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">REPUTATION</div>
            <div className="text-xl font-bold text-[#6444b8] mt-0.5">
              {state.stats.reputation} REP
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">COMPOUNDS CRAFTED</div>
            <div className="text-xl font-bold text-[#2968b8] mt-0.5">
              {formatCount(state.stats.compoundsCrafted ?? 0)}
            </div>
          </div>
          <div className="retro-inset p-2">
            <div className="font-pixel text-[7px] text-[#506070]">CIVIC LANDMARKS</div>
            <div className="text-xl font-bold text-[#1c8a3b] mt-0.5">
              {state.landmarks?.length ?? 0}/8 Built
            </div>
          </div>
        </div>

        {/* Offline Summary */}
        <div className="retro-inset p-2.5">
          <div className="font-pixel text-[7px] text-[#506070]">LAST OFFLINE SHIFT</div>
          {state.stats.lastOfflineSummary ? (
            <div className="text-base text-[#182028] mt-0.5">
              Mined{' '}
              <strong className="text-[#1c8a3b]">
                {formatCount(state.stats.lastOfflineSummary.totalItems)}
              </strong>{' '}
              elements
              {(state.stats.lastOfflineSummary.cashEarned ?? 0) > 0 && (
                <>
                  {' '}
                  &amp; earned{' '}
                  <strong className="text-[#99610b]">
                    {formatCash(state.stats.lastOfflineSummary.cashEarned ?? 0)}
                  </strong>
                </>
              )}{' '}
              over <strong>{formatDuration(state.stats.lastOfflineSummary.elapsedSec)}</strong> away.
            </div>
          ) : (
            <div className="text-base text-[#506070] mt-0.5">
              Your rigs keep mining at full active speed whenever the app is inactive. Returns
              after 3+ minutes show an Offline Shift Report!
            </div>
          )}
        </div>
      </div>

      {/* Player Action History Log */}
      <div className="retro-box p-3 space-y-2.5">
        <div className="border-b-2 border-[#182028] pb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
              PLAYER ACTION LOG
            </h2>
            <div className="text-sm text-[#506070]">
              Recent builds, upgrades, sales, crafts &amp; discoveries
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 bg-[#e7e5d6] border-2 border-[#586a7c] font-pixel text-[7px] text-[#182028]">
              {history.length}/150
            </span>
            {history.length > 0 &&
              (!confirmClearLog ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearLog(true)}
                  className="retro-btn retro-btn-cream px-2 py-1 text-[7px]"
                >
                  CLEAR
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    telemetry.clearPlayerHistory();
                    setConfirmClearLog(false);
                  }}
                  onBlur={() => setConfirmClearLog(false)}
                  className="retro-btn retro-btn-red px-2 py-1 text-[7px]"
                >
                  CONFIRM
                </button>
              ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {HISTORY_FILTERS.map((f) => {
            const active = historyFilter === f.id;
            const count =
              f.id === 'all'
                ? history.length
                : history.filter((entry) => entry.category === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setHistoryFilter(f.id);
                  setConfirmClearLog(false);
                }}
                className={`px-2 py-1 border-2 font-pixel text-[7px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2968b8] border-[#182028] text-[#ffffff] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                    : 'bg-[#e7e5d6] border-[#586a7c] text-[#2c3a47] hover:bg-[#dce2e8]'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Scrollable Action Feed */}
        <div className="retro-screen max-h-72 overflow-y-auto divide-y divide-[#25364a]">
          {filteredHistory.length === 0 ? (
            <div className="p-4 text-center space-y-1">
              <div className="font-pixel text-[8px] text-[#ffe066]">
                {history.length === 0 ? 'NO ACTIONS RECORDED YET' : 'NO MATCHING ACTIONS'}
              </div>
              <div className="text-sm text-[#9bb4cc]">
                {history.length === 0
                  ? 'Buy or upgrade rigs, sell elements, craft alloys, build landmarks, or discover new elements to populate your municipal log.'
                  : 'Try switching to ALL or another category filter above.'}
              </div>
            </div>
          ) : (
            filteredHistory.map((entry) => {
              const badge = CATEGORY_BADGE[entry.category] ?? CATEGORY_BADGE.system;
              return (
                <div key={entry.id} className="px-2.5 py-2 flex items-start gap-2">
                  <span
                    className={`mt-0.5 shrink-0 px-1.5 py-0.5 border font-pixel text-[6px] leading-none ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-base font-bold text-[#f4f6f0] leading-tight break-words">
                        {entry.title}
                      </div>
                      <div className="shrink-0 text-xs text-[#88a3bd] font-mono">
                        {formatHistoryTimestamp(entry.ts)}
                      </div>
                    </div>
                    {entry.detail && (
                      <div className="text-sm text-[#a6bed4] leading-snug break-words">
                        {entry.detail}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Console Options & PWA Install */}
      <div className="retro-box p-3 space-y-2.5">
        <h2 className="font-pixel text-[10px] text-[#182028]">CONSOLE OPTIONS</h2>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onToggleSound}
            className={`retro-btn py-2.5 text-[9px] ${
              state.soundEnabled ? 'retro-btn-green' : 'retro-btn-cream'
            }`}
          >
            AUDIO: {state.soundEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={onToggleScanlines}
            className={`retro-btn py-2.5 text-[9px] ${
              state.scanlinesEnabled ? 'retro-btn-gold' : 'retro-btn-cream'
            }`}
          >
            LCD GRID: {state.scanlinesEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {canInstallPwa ? (
          <button
            onClick={onInstallPwa}
            className="retro-btn retro-btn-blue w-full py-2.5 text-[9px]"
          >
            + INSTALL APP TO HOME SCREEN
          </button>
        ) : (
          <div className="retro-inset p-2 text-sm text-[#506070]">
            PWA Offline Ready — use &ldquo;Add to Home Screen&rdquo; in your browser to play
            fullscreen offline.
          </div>
        )}
      </div>

      {/* Export / Import Save JSON */}
      <div className="retro-box p-3 space-y-2.5">
        <h2 className="font-pixel text-[10px] text-[#182028]">SAVE ARCHIVE (JSON)</h2>
        <p className="text-sm text-[#506070]">
          Progress auto-saves every second. Export a backup or transfer your save below.
        </p>

        {statusMsg && (
          <div className="p-2 bg-[#d8f5de] border-2 border-[#1f8a3c] text-base text-[#0f471e]">
            {statusMsg}
          </div>
        )}

        <div className="space-y-2">
          <button
            onClick={handleExport}
            className="retro-btn retro-btn-gold w-full py-2 text-[9px]"
          >
            EXPORT / COPY SAVE JSON
          </button>

          {exportText && (
            <textarea
              readOnly
              value={exportText}
              rows={3}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full retro-inset p-2 text-sm text-[#182028] font-mono break-all"
            />
          )}

          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste exported JSON save string here..."
            rows={3}
            className="w-full retro-inset p-2 text-sm text-[#182028] font-mono placeholder:text-[#7a8999]"
          />

          <button
            onClick={handleImport}
            className="retro-btn retro-btn-blue w-full py-2 text-[9px]"
          >
            IMPORT SAVE JSON
          </button>
        </div>

        {/* 2-Step Reset Save */}
        <div className="pt-2 border-t-2 border-dashed border-[#9aa7b8]">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="retro-btn retro-btn-red w-full py-2.5 text-[9px]"
            >
              RESET SAVE DATA
            </button>
          ) : (
            <div className="space-y-2 p-2.5 bg-[#fce0e2] border-2 border-[#cc2936]">
              <div className="text-base font-bold text-[#6e0e16] text-center">
                Erase all 118 elements, rigs, cash, and infrastructure permanently?
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="retro-btn retro-btn-cream py-2 text-[9px]"
                >
                  CANCEL
                </button>
                <button
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                    setExportText('');
                    setStatusMsg('Fresh municipal charter started!');
                  }}
                  className="retro-btn retro-btn-red py-2 text-[9px]"
                >
                  CONFIRM WIPE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
