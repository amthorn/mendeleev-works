import { CATEGORY_META, ELEMENT_BY_SYMBOL } from '../data/elements';
import type { OfflineReport } from '../types/game';
import { formatCash, formatCount, formatDuration } from '../utils/format';

interface OfflineModalProps {
  report: OfflineReport;
  onClose: () => void;
}

export function OfflineModal({ report, onClose }: OfflineModalProps) {
  const storedEntries = Object.entries(report.elementsGained).sort((a, b) => b[1] - a[1]);
  const storedTotal = storedEntries.reduce((sum, [, qty]) => sum + qty, 0);
  const soldEntries = Object.entries(report.autoSoldBySymbol).sort((a, b) => b[1].cash - a[1].cash);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="retro-box w-full max-w-md p-4 animate-pop max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#182028] pb-2 mb-3">
          <h2 className="font-pixel text-[10px] sm:text-xs text-[#182028] leading-relaxed">
            OFFLINE SHIFT REPORT
          </h2>
          <span className="text-sm px-2 py-0.5 bg-[#d8f5de] border-2 border-[#182028] text-[#0f471e] font-bold shrink-0">
            {formatDuration(report.elapsedSec)} AWAY
          </span>
        </div>

        <p className="text-base text-[#182028] mb-3 leading-snug">
          Your rig fleet kept mining at full active speed while you were away!
        </p>

        {/* Top Headline Totals: Resources Mined & Total Cash Accrued */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="retro-inset p-2.5 bg-[#e9f8ed]">
            <div className="font-pixel text-[7px] text-[#0f471e]">RESOURCES MINED</div>
            <div className="text-2xl font-bold text-[#1c8a3b] leading-tight mt-0.5">
              +{formatCount(report.totalItems)}
            </div>
            <div className="text-xs text-[#506070]">
              {formatCount(storedTotal)} stored • {formatCount(report.autoSoldCount)} sold
            </div>
          </div>

          <div className="retro-inset p-2.5 bg-[#fff5cc]">
            <div className="font-pixel text-[7px] text-[#7a4b00]">MONEY ACCRUED</div>
            <div className="text-2xl font-bold text-[#99610b] leading-tight mt-0.5">
              +{formatCash(report.totalCashEarned)}
            </div>
            <div className="text-xs text-[#506070]">
              {report.autoSoldCash > 0 && report.discoveryBonusEarned > 0
                ? 'Auto-sell + discoveries'
                : report.autoSoldCash > 0
                ? 'From auto-selling'
                : report.discoveryBonusEarned > 0
                ? 'From new discoveries'
                : 'Stockpiled for later'}
            </div>
          </div>
        </div>

        {report.autoSoldCash > 0 && (
          <div className="mb-3 p-2.5 bg-[#fff5cc] border-2 border-[#182028] space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="font-pixel text-[8px] text-[#7a4b00]">
                  $ AUTO-SELL EARNINGS
                </div>
                <div className="text-sm text-[#211604]">
                  {formatCount(report.autoSoldCount)} element
                  {report.autoSoldCount === 1 ? '' : 's'} auto-sold at live market rates
                </div>
              </div>
              <span className="px-2 py-0.5 bg-[#ffe066] border-2 border-[#182028] font-pixel text-[9px] text-[#211604]">
                +{formatCash(report.autoSoldCash)}
              </span>
            </div>

            {soldEntries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {soldEntries.map(([sym, info]) => {
                  const el = ELEMENT_BY_SYMBOL[sym];
                  const meta = CATEGORY_META[el.category];
                  return (
                    <span
                      key={sym}
                      style={{ backgroundColor: meta.bg, color: meta.text }}
                      className="px-2 py-0.5 border-2 border-[#182028] text-xs font-bold flex items-center gap-1"
                    >
                      <span className="font-pixel text-[8px]">{sym}</span>
                      <span>×{formatCount(info.qty)}</span>
                      <span className="text-[#ffe066]">+{formatCash(info.cash)}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {report.newDiscoveries.length > 0 && (
          <div className="mb-3 p-2.5 bg-[#d8f5de] border-2 border-[#182028]">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
              <div className="font-pixel text-[8px] text-[#0f471e]">
                ★ NEW ELEMENTS COLLECTED ({report.newDiscoveries.length})
              </div>
              {report.discoveryBonusEarned > 0 && (
                <span className="px-2 py-0.5 bg-[#ffe066] border-2 border-[#182028] font-pixel text-[8px] text-[#211604]">
                  +{formatCash(report.discoveryBonusEarned)} BONUS
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {report.newDiscoveries.map((sym) => {
                const el = ELEMENT_BY_SYMBOL[sym];
                const meta = CATEGORY_META[el.category];
                return (
                  <span
                    key={sym}
                    style={{ backgroundColor: meta.bg, color: meta.text }}
                    className="px-2 py-0.5 border-2 border-[#182028] font-pixel text-[9px]"
                  >
                    #{el.z} {el.symbol}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {storedEntries.length > 0 && (
          <div className="mb-4">
            <div className="font-pixel text-[8px] text-[#506070] mb-1">
              STORED IN STOCKPILE (+{formatCount(storedTotal)})
            </div>
            <div className="retro-screen p-2.5 max-h-44 overflow-y-auto">
              <div className="grid grid-cols-3 gap-1.5">
                {storedEntries.map(([sym, qty]) => {
                  const el = ELEMENT_BY_SYMBOL[sym];
                  const meta = CATEGORY_META[el.category];
                  return (
                    <div
                      key={sym}
                      className="flex items-center justify-between px-2 py-1 border-2 bg-[#121a24]"
                      style={{ borderColor: meta.border }}
                    >
                      <span className="font-pixel text-[9px]" style={{ color: meta.text }}>
                        {sym}
                      </span>
                      <span className="text-base text-white">+{formatCount(qty)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <button onClick={onClose} className="retro-btn retro-btn-green w-full py-3 text-[10px]">
          ▶ COLLECT & RESUME SHIFT
        </button>
      </div>
    </div>
  );
}
