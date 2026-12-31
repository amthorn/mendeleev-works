import { useMemo, useState } from 'react';
import { CATEGORY_META, ELEMENTS, ELEMENT_BY_SYMBOL } from '../data/elements';
import { COMPOUND_BY_ID } from '../data/foundryConfig';
import { getRankForReputation } from '../data/gameConfig';
import {
  MARKET_TICK_MS,
  canCompleteContract,
  getCashYieldMultiplier,
  getElementMarketPrice,
} from '../engine/gameEngine';
import type { CompoundId, GameState } from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { telemetry } from '../utils/telemetry';
import { MarketChartPanel } from './MarketChartPanel';

interface MarketTabProps {
  state: GameState;
  nowMs: number;
  onSell: (symbol: string, qty: number) => void;
  onCompleteContract: (contractId: string) => void;
  onInspectElement: (symbol: string) => void;
  onInspectRequirement: (symbol: string) => void;
  onInspectCompound: (compoundId: CompoundId) => void;
}

export function MarketTab({
  state,
  nowMs,
  onSell,
  onCompleteContract,
  onInspectElement,
  onInspectRequirement,
  onInspectCompound,
}: MarketTabProps) {
  const [marketSort, setMarketSort] = useState<'owned' | 'hot' | 'value'>('owned');
  const [selectedChartSymbol, setSelectedChartSymbol] = useState<string>(
    () => state.rigs[0]?.targetSymbol ?? state.discovered[0] ?? 'Cu'
  );

  const handleFocusChartElement = (symbol: string) => {
    telemetry.logUserAction('market_focus_chart_element', { symbol }, state);
    setSelectedChartSymbol(symbol);
    document
      .getElementById('market-analytics-panel')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const secsUntilTick = Math.max(
    0,
    Math.ceil((state.marketNextTickAt - nowMs) / 1000)
  );
  const tickPct = Math.min(
    100,
    Math.max(0, 100 - ((state.marketNextTickAt - nowMs) / MARKET_TICK_MS) * 100)
  );

  const cashYieldMult = getCashYieldMultiplier(state);
  const rank = getRankForReputation(state.stats.reputation);

  const tickerElements = useMemo(() => {
    const syms =
      state.discovered.length >= 4
        ? state.discovered
        : ['C', 'Fe', 'O', 'Cu', 'Si', 'Al'];
    return syms.slice(0, 24).map((sym) => {
      const m = state.market[sym];
      const price = getElementMarketPrice(state, sym);
      return {
        symbol: sym,
        price,
        mult: m?.multiplier ?? 1,
        trend: m?.trend ?? 'flat',
      };
    });
  }, [state]);

  const exchangeRows = useMemo(() => {
    const list = ELEMENTS.filter((el) => state.discovered.includes(el.symbol)).map(
      (el) => ({
        el,
        owned: state.inventory[el.symbol] ?? 0,
        price: getElementMarketPrice(state, el.symbol),
        market: state.market[el.symbol] ?? {
          multiplier: 1,
          prevMultiplier: 1,
          trend: 'flat' as const,
        },
      })
    );

    if (marketSort === 'owned') {
      list.sort((a, b) => b.owned - a.owned || b.price - a.price);
    } else if (marketSort === 'hot') {
      list.sort((a, b) => b.market.multiplier - a.market.multiplier);
    } else {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [state, marketSort]);

  return (
    <div className="space-y-3 pb-4">
      {/* Live Ticker-Tape Exchange Monitor */}
      <div className="retro-screen overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#101822] border-b-2 border-[#364b63]">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 bg-[#38c958] border border-white animate-pulse" />
            <span className="font-pixel text-[8px] text-[#ffe066]">
              MUNICIPAL TICKER-TAPE EXCHANGE
            </span>
          </div>
          <span className="text-sm text-[#a8c0d8]">Quote in {secsUntilTick}s</span>
        </div>

        <div className="bg-[#182330] py-2 overflow-hidden border-b border-[#2e4054]">
          <div className="ticker-track">
            {[...tickerElements, ...tickerElements].map((item, idx) => (
              <button
                key={`${item.symbol}_${idx}`}
                onClick={() => onInspectElement(item.symbol)}
                className="flex items-center gap-1.5 px-3 border-r border-[#2e4054] text-base cursor-pointer hover:bg-[#243447]"
              >
                <span className="font-pixel text-[9px] text-white">{item.symbol}</span>
                <span className="text-[#ffe066]">{formatCash(item.price)}</span>
                <span
                  className={
                    item.trend === 'up'
                      ? 'text-[#62e37d]'
                      : item.trend === 'down'
                      ? 'text-[#ff6b77]'
                      : 'text-[#a8c0d8]'
                  }
                >
                  {item.trend === 'up' ? '▲' : item.trend === 'down' ? '▼' : '▬'}{' '}
                  {item.mult.toFixed(2)}x
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="h-2 bg-[#101822]">
          <div
            className="h-full bg-[#ffe066] transition-all duration-300"
            style={{ width: `${tickPct}%` }}
          />
        </div>
      </div>

      {/* Element Price / Mining Rate / Stockpile Line Graphs */}
      <MarketChartPanel
        state={state}
        nowMs={nowMs}
        selectedSymbol={selectedChartSymbol}
        onSelectSymbol={setSelectedChartSymbol}
        onInspectElement={onInspectElement}
      />

      {/* Municipal Contracts Board */}
      <div className="retro-box p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#182028] pb-2">
          <div>
            <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
              MUNICIPAL CONTRACTS (3)
            </h2>
            <div className="text-base text-[#506070]">
              Rank: <strong className="text-[#2968b8]">{rank.title}</strong> • Rep:{' '}
              <strong className="text-[#99610b]">{state.stats.reputation}</strong>
            </div>
          </div>
          {cashYieldMult > 1 && (
            <span className="px-2 py-0.5 bg-[#d8f5de] border-2 border-[#182028] text-[#0f471e] font-pixel text-[7px]">
              +{Math.round((cashYieldMult - 1) * 100)}% PAY
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {state.contracts.map((contract) => {
            const canDeliver = canCompleteContract(state, contract);
            const payout = Math.round(contract.cashReward * cashYieldMult);
            const hasCompounds = Boolean(
              contract.compoundRequirements && contract.compoundRequirements.length > 0
            );

            return (
              <div
                key={contract.id}
                className={`p-2.5 border-2 ${
                  canDeliver
                    ? 'bg-[#e6faea] border-[#1c8a3b]'
                    : 'bg-[#e7e5d6] border-[#586a7c]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-pixel text-[9px] text-[#182028]">
                      ▶ {contract.title}
                    </h3>
                    <p className="text-base text-[#506070] leading-snug">
                      {contract.flavor}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-pixel text-[10px] text-[#99610b]">
                      {formatCash(payout)}
                    </div>
                    <div className="text-xs font-bold text-[#2968b8]">
                      +{contract.reputationReward} REP
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {contract.compoundRequirements?.map((creq) => {
                    const have = state.compounds?.[creq.compoundId] ?? 0;
                    const ok = have >= creq.amount;
                    const comp = COMPOUND_BY_ID[creq.compoundId];
                    if (!comp) return null;
                    return (
                      <button
                        key={creq.compoundId}
                        onClick={() => onInspectCompound(creq.compoundId)}
                        title={`Craft ${comp.name} in Town → Foundry`}
                        className={`px-2 py-0.5 border-2 text-sm font-bold cursor-pointer underline decoration-dotted underline-offset-2 transition-transform active:translate-y-0.5 hover:brightness-105 ${
                          ok
                            ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d] shadow-[inset_0_2px_0_#9effb5,0_2px_0_#0c4a1c]'
                            : 'bg-[#eb3b49] border-[#5c0b12] text-white shadow-[inset_0_2px_0_#ff9ca4,0_2px_0_#5c0b12]'
                        }`}
                      >
                        {ok ? '✓ ' : '✗ '}⚙ {have}/{creq.amount} {comp.name} ({comp.formula}) ▸
                      </button>
                    );
                  })}
                  {contract.requirements.map((req) => {
                    const have = state.inventory[req.symbol] ?? 0;
                    const ok = have >= req.amount;
                    const el = ELEMENT_BY_SYMBOL[req.symbol];
                    return (
                      <button
                        key={req.symbol}
                        onClick={() => onInspectRequirement(req.symbol)}
                        title={`View ${el.name} (${req.symbol}) on the Periodic Table`}
                        className={`px-2 py-0.5 border-2 text-sm font-bold cursor-pointer underline decoration-dotted underline-offset-2 transition-transform active:translate-y-0.5 hover:brightness-105 ${
                          ok
                            ? 'bg-[#2fd657] border-[#0c4a1c] text-[#04240d] shadow-[inset_0_2px_0_#9effb5,0_2px_0_#0c4a1c]'
                            : 'bg-[#eb3b49] border-[#5c0b12] text-white shadow-[inset_0_2px_0_#ff9ca4,0_2px_0_#5c0b12]'
                        }`}
                      >
                        {ok ? '✓ ' : '✗ '}
                        {have}/{req.amount} {el.name} ({req.symbol}) ▸
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => onCompleteContract(contract.id)}
                  disabled={!canDeliver}
                  className={`retro-btn w-full mt-2.5 py-2 text-[9px] ${
                    canDeliver ? 'retro-btn-green' : 'retro-btn-cream'
                  }`}
                >
                  {canDeliver
                    ? `DELIVER FOR ${formatCash(payout)}`
                    : hasCompounds
                    ? 'CRAFT ALLOY & GATHER ITEMS'
                    : 'MINE REQUIRED ELEMENTS'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Surplus Spot Market */}
      <div className="retro-box p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap border-b-2 border-[#182028] pb-2">
          <h2 className="font-pixel text-[10px] text-[#182028]">SURPLUS SPOT MARKET</h2>
          <div className="flex gap-1">
            {(
              [
                ['owned', 'STOCK'],
                ['hot', 'HOT ▲'],
                ['value', 'PRICE'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setMarketSort(key)}
                className={`px-2 py-0.5 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer ${
                  marketSort === key
                    ? 'bg-[#2968b8] text-white'
                    : 'bg-[#e7e5d6] text-[#182028]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {exchangeRows.length === 0 ? (
          <div className="retro-inset p-4 text-center text-base text-[#506070]">
            Harvest your first elements in the Works tab to trade on the Surplus Market!
          </div>
        ) : (
          <div className="space-y-2">
            {exchangeRows.map(({ el, owned, price, market }) => {
              const meta = CATEGORY_META[el.category];
              const isHot = market.multiplier >= 1.25;
              const isDip = market.multiplier <= 0.82;
              return (
                <div
                  key={el.symbol}
                  className="retro-inset p-2 flex items-center justify-between gap-2"
                >
                  <button
                    onClick={() => onInspectElement(el.symbol)}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <div
                      className="w-11 h-11 border-2 border-[#182028] flex flex-col items-center justify-center shrink-0"
                      style={{
                        backgroundColor: meta.bg,
                        color: meta.text,
                      }}
                    >
                      <span className="font-pixel text-[10px]">{el.symbol}</span>
                      <span className="text-[11px] leading-none text-white">
                        x{formatCount(owned)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[#182028] leading-tight truncate">
                        {el.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm leading-tight">
                        <span className="text-[#99610b] font-bold">
                          {formatCash(price)}
                        </span>
                        <span
                          className={
                            market.trend === 'up'
                              ? 'text-[#1c8a3b] font-bold'
                              : market.trend === 'down'
                              ? 'text-[#cc2936] font-bold'
                              : 'text-[#506070]'
                          }
                        >
                          {market.trend === 'up' ? '▲' : market.trend === 'down' ? '▼' : '▬'}{' '}
                          {market.multiplier.toFixed(2)}x
                        </span>
                        {isHot && (
                          <span className="px-1 bg-[#38c958] text-[#0b2412] border border-[#182028] font-pixel text-[7px]">
                            HOT
                          </span>
                        )}
                        {isDip && (
                          <span className="px-1 bg-[#cc2936] text-white border border-[#182028] font-pixel text-[7px]">
                            LOW
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleFocusChartElement(el.symbol)}
                      title={`View ${el.name} (${el.symbol}) graphs`}
                      aria-label={`View ${el.name} charts`}
                      className={`retro-btn px-1.5 py-1.5 text-[8px] ${
                        selectedChartSymbol === el.symbol ? 'retro-btn-blue' : 'retro-btn-cream'
                      }`}
                    >
                      📈
                    </button>
                    <button
                      onClick={() => onSell(el.symbol, 1)}
                      disabled={owned < 1}
                      className="retro-btn retro-btn-gold px-2 py-1.5 text-[8px]"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => onSell(el.symbol, 10)}
                      disabled={owned < 10}
                      className="retro-btn retro-btn-gold px-2 py-1.5 text-[8px]"
                    >
                      -10
                    </button>
                    <button
                      onClick={() => onSell(el.symbol, owned)}
                      disabled={owned < 1}
                      className="retro-btn retro-btn-green px-2 py-1.5 text-[8px]"
                    >
                      ALL
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
