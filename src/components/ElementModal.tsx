import { CATEGORY_META, ELEMENT_BY_SYMBOL } from '../data/elements';
import { SITE_BY_ID, getUpgradesUsingElement } from '../data/gameConfig';
import {
  getDiscoveryBonus,
  getElementMarketPrice,
  getElementMiningRatePerMin,
  getRigCycleSecForElement,
  getRigsBySite,
} from '../engine/gameEngine';
import type { GameState, SiteId } from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { ElementArt64, getElementPhysicalState } from './ElementArt64';
import { ElementVialIcon } from './PixelIcons';

interface ElementModalProps {
  symbol: string;
  state: GameState;
  onSell: (symbol: string, qty: number) => void;
  onJumpToOwnedRig: (rigId: string, siteId: SiteId) => void;
  onJumpToBuyRig: (siteId: SiteId, symbol: string) => void;
  onClose: () => void;
}

export function ElementModal({
  symbol,
  state,
  onSell,
  onJumpToOwnedRig,
  onJumpToBuyRig,
  onClose,
}: ElementModalProps) {
  const el = ELEMENT_BY_SYMBOL[symbol];
  if (!el) return null;

  const meta = CATEGORY_META[el.category];
  const discovered = state.discovered.includes(el.symbol);
  const physicalState = getElementPhysicalState(el);
  const owned = state.inventory[el.symbol] ?? 0;
  const marketEntry = state.market[el.symbol];
  const unitPrice = getElementMarketPrice(state, el.symbol);
  const site = SITE_BY_ID[el.siteId];
  const siteRigs = getRigsBySite(state, el.siteId);
  const miningNow = siteRigs.filter((r) => r.targetSymbol === el.symbol);
  const jumpRig = miningNow[0] ?? siteRigs[0] ?? null;
  const siteReady = siteRigs.length > 0;
  const atMaxRigs = siteRigs.length >= site.maxRigs;
  const upgradesUsing = getUpgradesUsingElement(el.symbol);

  const previewLevel = miningNow[0]?.level ?? siteRigs[0]?.level ?? 1;
  const cycleSec = getRigCycleSecForElement(state, el.siteId, previewLevel, el.symbol);
  const ratePerMin = getElementMiningRatePerMin(state, el.siteId, previewLevel, el.symbol);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="retro-box w-full max-w-md p-4 animate-pop max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Element Specimen Showcase with 64x64 Pixel Art */}
        <div className="flex items-start gap-3 pb-3 border-b-2 border-[#182028]">
          <div
            className="w-24 h-24 shrink-0 border-3 border-[#182028] relative overflow-hidden bg-[#16202e]"
            style={{
              boxShadow: discovered
                ? `0 0 12px ${meta.glow}, 2px 2px 0 #182028`
                : '2px 2px 0 #182028',
            }}
          >
            <ElementArt64 symbol={el.symbol} discovered={discovered} className="w-full h-full" />
            <span className="absolute top-0.5 left-1 px-1 bg-[#182028]/85 font-pixel text-[7px] text-[#e6eef8]">
              #{String(el.z).padStart(3, '0')}
            </span>
            <span
              className="absolute bottom-0.5 right-0.5 px-1.5 py-0.5 border border-[#182028] font-pixel text-[9px] leading-none"
              style={{
                backgroundColor: discovered ? meta.bg : '#182330',
                color: discovered ? meta.text : '#7c8fa3',
              }}
            >
              {el.symbol}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <ElementVialIcon collected={discovered} className="w-4 h-4 shrink-0" />
                  <h2 className="font-pixel text-xs sm:text-sm text-[#182028] leading-snug break-words">
                    {el.name.toUpperCase()}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                  <span
                    className="px-2 py-0.5 border-2 border-[#182028] text-xs leading-none"
                    style={{
                      backgroundColor: meta.bg,
                      color: meta.text,
                    }}
                  >
                    {meta.label}
                  </span>
                  <span className="px-1.5 py-0.5 border-2 border-[#182028] bg-[#e7e5d6] text-[#182028] font-pixel text-[7px] leading-none">
                    {physicalState} • T{el.tier}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="retro-btn retro-btn-red px-2 py-1 text-[9px] shrink-0"
                aria-label="Close element details"
              >
                X
              </button>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-base">
              <span>
                Status:{' '}
                <strong className={discovered ? 'text-[#1c8a3b]' : 'text-[#506070]'}>
                  {discovered ? 'COLLECTED' : 'UNDISCOVERED'}
                </strong>
              </span>
              <span>
                Stock: <strong className="text-[#99610b]">{formatCount(owned)}</strong>
              </span>
            </div>

            {!discovered && (
              <div className="mt-1.5 inline-block px-2 py-0.5 bg-[#ffe066] border-2 border-[#182028] font-pixel text-[7px] text-[#211604]">
                ★ FIRST-DISCOVERY BONUS: +{formatCash(getDiscoveryBonus(state.discovered.length))}
              </div>
            )}
          </div>
        </div>

        {/* Source, Mining Rate & Direct Rig / Shop Navigation Buttons */}
        <div className="mt-3 retro-inset p-2.5 space-y-2">
          <div className="font-pixel text-[8px] text-[#506070]">COMPATIBLE RIG & RATE</div>
          <div className="flex items-center justify-between gap-2 text-base">
            <span className="text-[#182028] font-bold">{site.name}</span>
            <span
              className={`px-1.5 py-0.5 border-2 border-[#182028] font-pixel text-[7px] shrink-0 ${
                miningNow.length > 0
                  ? 'bg-[#38c958] text-[#0b2412]'
                  : siteReady
                  ? 'bg-[#ffe066] text-[#211604]'
                  : 'bg-[#cc2936] text-white'
              }`}
            >
              {miningNow.length > 0
                ? `${miningNow.length} MINING`
                : siteReady
                ? `${siteRigs.length} OWNED`
                : 'NOT OWNED'}
            </span>
          </div>

          <div className="text-base text-[#2968b8] font-bold">
            Mining Rate (Lv.{previewLevel} Rig):{' '}
            {ratePerMin >= 10 ? ratePerMin.toFixed(1) : ratePerMin.toFixed(2)}/min (
            {cycleSec.toFixed(1)}s/cycle)
          </div>

          <div className="space-y-1.5 pt-0.5">
            {jumpRig ? (
              <button
                onClick={() => onJumpToOwnedRig(jumpRig.id, el.siteId)}
                className={`retro-btn w-full py-2 px-2 text-[8px] whitespace-normal text-center leading-relaxed ${
                  miningNow.length > 0 ? 'retro-btn-green' : 'retro-btn-blue'
                }`}
              >
                {miningNow.length > 0
                  ? `▶ GO TO ${site.shortName.toUpperCase()} #${jumpRig.rigNumber} (MINING ${el.symbol})`
                  : `▶ GO TO OWNED ${site.shortName.toUpperCase()} #${jumpRig.rigNumber} (MINING ${jumpRig.targetSymbol})`}
              </button>
            ) : (
              <button
                disabled
                className="retro-btn retro-btn-cream w-full py-2 px-2 text-[8px] whitespace-normal text-center leading-relaxed"
              >
                NO OWNED RIG FOR {el.symbol} YET
              </button>
            )}

            <button
              onClick={() => onJumpToBuyRig(el.siteId, el.symbol)}
              className="retro-btn retro-btn-gold w-full py-2 px-2 text-[8px] whitespace-normal text-center leading-relaxed"
            >
              {atMaxRigs
                ? `▶ VIEW ${site.name.toUpperCase()} IN SHOP (MAX OWNED)`
                : `▶ BUY ${site.name.toUpperCase()} IN SHOP`}
            </button>
          </div>
        </div>

        {/* Live Market Price & Quick Sell */}
        <div className="mt-3 retro-inset p-2.5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="font-pixel text-[8px] text-[#506070]">LIVE MARKET PRICE</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-pixel text-sm text-[#99610b]">
                  {formatCash(unitPrice)}
                </span>
                <span className="text-sm text-[#506070]">(base {formatCash(el.baseValue)})</span>
              </div>
            </div>
            {marketEntry && (
              <div
                className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[8px] ${
                  marketEntry.trend === 'up'
                    ? 'bg-[#d8f5de] text-[#0f471e]'
                    : marketEntry.trend === 'down'
                    ? 'bg-[#fce0e2] text-[#8c1822]'
                    : 'bg-[#f8f7ee] text-[#182028]'
                }`}
              >
                {marketEntry.trend === 'up' ? '▲' : marketEntry.trend === 'down' ? '▼' : '▬'}{' '}
                {marketEntry.multiplier.toFixed(2)}x
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onSell(el.symbol, 1)}
              disabled={owned < 1}
              className="retro-btn retro-btn-gold py-2 text-[8px] flex-col gap-0.5"
            >
              <span>SELL 1</span>
              <span className="font-retro text-sm">{formatCash(unitPrice)}</span>
            </button>
            <button
              onClick={() => onSell(el.symbol, 10)}
              disabled={owned < 10}
              className="retro-btn retro-btn-gold py-2 text-[8px] flex-col gap-0.5"
            >
              <span>SELL 10</span>
              <span className="font-retro text-sm">{formatCash(unitPrice * 10)}</span>
            </button>
            <button
              onClick={() => onSell(el.symbol, owned)}
              disabled={owned < 1}
              className="retro-btn retro-btn-green py-2 text-[8px] flex-col gap-0.5"
            >
              <span>SELL ALL</span>
              <span className="font-retro text-sm">{formatCash(unitPrice * owned)}</span>
            </button>
          </div>
        </div>

        {/* Utility Uses */}
        <div className="mt-3 retro-inset p-2.5">
          <div className="font-pixel text-[8px] text-[#506070] mb-1">
            INFRASTRUCTURE UTILITY USES
          </div>
          {upgradesUsing.length === 0 ? (
            <p className="text-base text-[#506070]">
              No direct utility recipe — great for Municipal Contracts & Market sales!
            </p>
          ) : (
            <ul className="space-y-1">
              {upgradesUsing.map((u) => (
                <li key={u.id} className="text-base text-[#182028] flex items-center gap-1.5">
                  <span className="text-[#2968b8]">▶</span>
                  <span>
                    <strong>{u.name}</strong> (Lv.{state.upgrades[u.id]}/{u.maxLevel})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
