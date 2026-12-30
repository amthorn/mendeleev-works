import { CATEGORY_META, ELEMENT_BY_SYMBOL } from '../data/elements';
import type { OfflineReport } from '../types/game';
import { formatCash, formatDuration } from '../utils/format';

interface OfflineModalProps {
  report: OfflineReport;
  onClose: () => void;
}

export function OfflineModal({ report, onClose }: OfflineModalProps) {
  const entries = Object.entries(report.elementsGained).sort((a, b) => b[1] - a[1]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="retro-box w-full max-w-md p-4 animate-pop">
        <div className="flex items-center justify-between border-b-2 border-[#182028] pb-2 mb-3">
          <h2 className="font-pixel text-[10px] sm:text-xs text-[#182028] leading-relaxed">
            OFFLINE SHIFT REPORT
          </h2>
          <span className="text-sm px-2 py-0.5 bg-[#d8f5de] border-2 border-[#182028] text-[#0f471e] font-bold">
            {formatDuration(report.elapsedSec)}
            {report.capped ? ' (2H MAX)' : ''}
          </span>
        </div>

        <p className="text-lg text-[#182028] mb-3 leading-snug">
          While you were away, your rig fleet harvested{' '}
          <strong className="text-[#1c8a3b]">{report.totalItems}</strong> targeted elements!
        </p>

        {report.autoSoldCash > 0 && (
          <div className="mb-3 p-2.5 bg-[#fff5cc] border-2 border-[#182028] flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="font-pixel text-[9px] text-[#7a4b00]">
                💰 AUTO-SELL EARNINGS
              </div>
              <div className="text-sm text-[#211604]">
                {report.autoSoldCount} element{report.autoSoldCount === 1 ? '' : 's'} sold on harvest
              </div>
            </div>
            <span className="px-2 py-0.5 bg-[#ffe066] border-2 border-[#182028] font-pixel text-[9px] text-[#211604]">
              +{formatCash(report.autoSoldCash)}
            </span>
          </div>
        )}

        {report.newDiscoveries.length > 0 && (
          <div className="mb-3 p-2.5 bg-[#d8f5de] border-2 border-[#182028]">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
              <div className="font-pixel text-[9px] text-[#0f471e]">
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

        {entries.length > 0 && (
          <div className="retro-screen p-2.5 max-h-44 overflow-y-auto mb-4">
            <div className="grid grid-cols-3 gap-1.5">
              {entries.map(([sym, qty]) => {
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
                    <span className="text-base text-white">+{qty}</span>
                  </div>
                );
              })}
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
