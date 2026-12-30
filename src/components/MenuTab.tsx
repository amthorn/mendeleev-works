import { useState } from 'react';
import { TOTAL_ELEMENTS } from '../data/elements';
import { getRankForReputation } from '../data/gameConfig';
import type { GameState } from '../types/game';
import { formatCash, formatCount, formatDuration } from '../utils/format';
import { telemetry } from '../utils/telemetry';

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
