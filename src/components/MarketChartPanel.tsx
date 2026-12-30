import { memo, useCallback, useMemo, useState } from 'react';
import { CATEGORY_META, ELEMENT_BY_SYMBOL } from '../data/elements';
import {
  getCombinedMiningRatePerMin,
  getElementMarketPrice,
} from '../engine/gameEngine';
import type { ElementHistoryPoint, GameState } from '../types/game';
import { formatCash, formatCount } from '../utils/format';
import { telemetry } from '../utils/telemetry';

export type MarketChartMetric = 'price' | 'rate' | 'stock';

interface MarketChartPanelProps {
  state: GameState;
  nowMs: number;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onInspectElement: (symbol: string) => void;
}

const METRIC_META: Record<
  MarketChartMetric,
  {
    label: string;
    shortLabel: string;
    stroke: string;
    fill: string;
    badgeBg: string;
    badgeText: string;
    formatValue: (v: number) => string;
    formatAxis: (v: number) => string;
  }
> = {
  price: {
    label: 'PRICE ($)',
    shortLabel: 'PRICE',
    stroke: '#ffe066',
    fill: 'rgba(255, 224, 102, 0.18)',
    badgeBg: '#ffe066',
    badgeText: '#211604',
    formatValue: (v) => formatCash(Math.round(v)),
    formatAxis: (v) => formatCash(Math.round(v)),
  },
  rate: {
    label: 'MINING RATE',
    shortLabel: 'RATE',
    stroke: '#4ee89d',
    fill: 'rgba(78, 232, 157, 0.18)',
    badgeBg: '#38c958',
    badgeText: '#0b2412',
    formatValue: (v) => `${v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2)}/m`,
    formatAxis: (v) => `${v >= 10 ? v.toFixed(1) : v.toFixed(2)}/m`,
  },
  stock: {
    label: 'STOCKPILE',
    shortLabel: 'STOCK',
    stroke: '#6ec6ff',
    fill: 'rgba(110, 198, 255, 0.18)',
    badgeBg: '#6ec6ff',
    badgeText: '#0b2038',
    formatValue: (v) => formatCount(Math.round(v)),
    formatAxis: (v) => formatCount(Math.round(v)),
  },
};

function formatRelativeAge(timestampMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.round((nowMs - timestampMs) / 1000));
  if (diffSec < 5) return 'NOW';
  if (diffSec < 60) return `-${diffSec}s`;
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  if (mins < 60) return secs > 0 ? `-${mins}m ${secs}s` : `-${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `-${hrs}h ${remMins}m` : `-${hrs}h`;
}

function getPointValue(pt: ElementHistoryPoint, metric: MarketChartMetric): number {
  if (metric === 'price') return pt.price;
  if (metric === 'rate') return pt.rate;
  return pt.stock;
}

interface StableElementSelectProps {
  value: string;
  optionsKey: string;
  onSelect: (symbol: string) => void;
}

// Isolated & memoized so 1s simulation ticks and live stock changes never mutate
// <option> children while the native mobile <select> popover is open.
const StableElementSelect = memo(function StableElementSelect({
  value,
  optionsKey,
  onSelect,
}: StableElementSelectProps) {
  const [frozenOptionsKey, setFrozenOptionsKey] = useState<string | null>(null);
  const effectiveOptionsKey = frozenOptionsKey ?? optionsKey;

  const options = useMemo(
    () =>
      effectiveOptionsKey
        .split(',')
        .filter(Boolean)
        .map((entry) => {
          const [sym, minedFlag] = entry.split(':');
          return { sym, isMined: minedFlag === '1' };
        }),
    [effectiveOptionsKey]
  );

  return (
    <select
      id="market-chart-element-select"
      value={value}
      onFocus={() => setFrozenOptionsKey(optionsKey)}
      onBlur={() => setFrozenOptionsKey(null)}
      onChange={(e) => {
        setFrozenOptionsKey(null);
        onSelect(e.target.value);
      }}
      className="flex-1 min-w-0 bg-[#f8f7ee] border-2 border-[#182028] px-2 py-1 text-base font-bold text-[#182028] cursor-pointer"
    >
      {options.map(({ sym, isMined }) => {
        const def = ELEMENT_BY_SYMBOL[sym];
        if (!def) return null;
        return (
          <option key={sym} value={sym}>
            {def.symbol} — {def.name}
            {isMined ? ' [MINING]' : ''}
          </option>
        );
      })}
    </select>
  );
});

export function MarketChartPanel({
  state,
  nowMs,
  selectedSymbol,
  onSelectSymbol,
  onInspectElement,
}: MarketChartPanelProps) {
  const [metric, setMetric] = useState<MarketChartMetric>('price');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const minedSymbolsKey = useMemo(() => {
    const set = new Set<string>();
    for (const r of state.rigs) set.add(r.targetSymbol);
    return Array.from(set).sort().join(',');
  }, [state.rigs]);

  const discoveredKey = useMemo(
    () => [...state.discovered].sort().join(','),
    [state.discovered]
  );

  const historyKeysKey = useMemo(
    () => Object.keys(state.elementHistory ?? {}).sort().join(','),
    [state.elementHistory]
  );

  const activelyMinedSet = useMemo(
    () => new Set(minedSymbolsKey ? minedSymbolsKey.split(',') : []),
    [minedSymbolsKey]
  );

  // Ordered list of chartable elements: actively mined first, then atomic number.
  // Intentionally excludes live inventory counts so option order stays stable while scrolling.
  const selectableSymbols = useMemo(() => {
    const set = new Set<string>();
    for (const s of activelyMinedSet) set.add(s);
    if (discoveredKey) {
      for (const s of discoveredKey.split(',')) {
        if (ELEMENT_BY_SYMBOL[s]) set.add(s);
      }
    }
    if (historyKeysKey) {
      for (const s of historyKeysKey.split(',')) {
        if (ELEMENT_BY_SYMBOL[s]) set.add(s);
      }
    }
    if (set.size === 0) set.add('Cu');

    return Array.from(set).sort((a, b) => {
      const aMined = activelyMinedSet.has(a) ? 1 : 0;
      const bMined = activelyMinedSet.has(b) ? 1 : 0;
      if (aMined !== bMined) return bMined - aMined;
      return (ELEMENT_BY_SYMBOL[a]?.z ?? 999) - (ELEMENT_BY_SYMBOL[b]?.z ?? 999);
    });
  }, [activelyMinedSet, discoveredKey, historyKeysKey]);

  const optionsKey = useMemo(
    () =>
      selectableSymbols
        .map((sym) => `${sym}:${activelyMinedSet.has(sym) ? '1' : '0'}`)
        .join(','),
    [selectableSymbols, activelyMinedSet]
  );

  const handleSelectFromDropdown = useCallback(
    (sym: string) => {
      telemetry.logUserAction('market_chart_element_change', { symbol: sym, source: 'dropdown' });
      onSelectSymbol(sym);
      setActiveIdx(null);
    },
    [onSelectSymbol]
  );

  const effectiveSymbol = selectableSymbols.includes(selectedSymbol)
    ? selectedSymbol
    : selectableSymbols[0];
  const el = ELEMENT_BY_SYMBOL[effectiveSymbol] ?? ELEMENT_BY_SYMBOL.Cu;
  const elMeta = CATEGORY_META[el.category];
  const cfg = METRIC_META[metric];

  // Combine persisted 15s history with a live "now" point so sales/upgrades/harvests reflect immediately
  const series: ElementHistoryPoint[] = useMemo(() => {
    const stored = state.elementHistory?.[effectiveSymbol] ?? [];
    const livePoint: ElementHistoryPoint = {
      t: nowMs,
      price: getElementMarketPrice(state, effectiveSymbol),
      rate: Number(getCombinedMiningRatePerMin(state, effectiveSymbol).toFixed(2)),
      stock: state.inventory[effectiveSymbol] ?? 0,
    };

    if (stored.length === 0) {
      return [livePoint];
    }

    const last = stored[stored.length - 1];
    const valueChanged =
      last.price !== livePoint.price ||
      last.rate !== livePoint.rate ||
      last.stock !== livePoint.stock;
    if (valueChanged || nowMs - last.t >= 2000) {
      return [...stored, livePoint];
    }
    return stored;
  }, [state, effectiveSymbol, nowMs]);

  const values = series.map((pt) => getPointValue(pt, metric));
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const firstVal = values[0] ?? 0;
  const latestVal = values[values.length - 1] ?? 0;

  const clampedActiveIdx =
    activeIdx !== null && activeIdx >= 0 && activeIdx < series.length ? activeIdx : null;
  const displayIdx = clampedActiveIdx ?? series.length - 1;
  const displayPoint = series[displayIdx];
  const displayVal = getPointValue(displayPoint, metric);

  const delta = latestVal - firstVal;
  const deltaPct = firstVal > 0 ? (delta / firstVal) * 100 : null;

  // SVG layout coordinates
  const W = 340;
  const H = 148;
  const PAD_L = 50;
  const PAD_R = 12;
  const PAD_T = 14;
  const PAD_B = 22;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  let yMin: number;
  let yMax: number;
  if (rawMin === rawMax) {
    const pad =
      metric === 'rate'
        ? Math.max(0.5, rawMax * 0.25)
        : Math.max(1, Math.ceil(rawMax * 0.2));
    yMin = Math.max(0, rawMin - pad);
    yMax = rawMax + pad;
  } else {
    const span = rawMax - rawMin;
    const pad = span * 0.12;
    yMin = Math.max(0, rawMin - pad);
    yMax = rawMax + pad;
  }
  const yMid = (yMin + yMax) / 2;

  const toX = (idx: number) => {
    if (series.length <= 1) return PAD_L + plotW;
    return PAD_L + (idx / (series.length - 1)) * plotW;
  };
  const toY = (val: number) => {
    if (yMax <= yMin) return PAD_T + plotH / 2;
    const norm = (val - yMin) / (yMax - yMin);
    return PAD_T + plotH - norm * plotH;
  };

  const coords = series.map((pt, idx) => ({
    x: toX(idx),
    y: toY(getPointValue(pt, metric)),
  }));

  const linePointsAttr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPointsAttr =
    coords.length >= 2
      ? `${coords[0].x.toFixed(1)},${(PAD_T + plotH).toFixed(1)} ${linePointsAttr} ${coords[
          coords.length - 1
        ].x.toFixed(1)},${(PAD_T + plotH).toFixed(1)}`
      : '';

  const handleSvgPointer = (clientX: number, svgEl: SVGSVGElement) => {
    if (series.length <= 1) return;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * W;
    const norm = Math.max(0, Math.min(1, (relX - PAD_L) / plotW));
    const idx = Math.round(norm * (series.length - 1));
    setActiveIdx(idx);
  };

  const startAgeLabel = formatRelativeAge(series[0].t, nowMs);
  const midAgeLabel =
    series.length >= 3 ? formatRelativeAge(series[Math.floor(series.length / 2)].t, nowMs) : '';

  return (
    <div id="market-analytics-panel" className="retro-box p-3 space-y-2.5 scroll-mt-28">
      {/* Header + Metric Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#182028] pb-2">
        <div className="min-w-0">
          <h2 className="font-pixel text-[10px] sm:text-[11px] text-[#182028]">
            ELEMENT CHARTS
          </h2>
          <div className="text-sm text-[#506070] leading-tight">
            Track price, mining rate &amp; stockpile over time
          </div>
        </div>
        <button
          type="button"
          onClick={() => onInspectElement(el.symbol)}
          style={{
            backgroundColor: elMeta.bg,
            color: elMeta.text,
          }}
          className="px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] cursor-pointer shadow-[2px_2px_0_#0d151e] active:translate-y-0.5 shrink-0"
        >
          {el.symbol} INFO ▸
        </button>
      </div>

      {/* 3 Metric Switcher Buttons */}
      <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Chart metric">
        {(['price', 'rate', 'stock'] as const).map((m) => {
          const mCfg = METRIC_META[m];
          const active = metric === m;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (m !== metric) {
                  telemetry.logUserAction('market_chart_metric_change', { from: metric, to: m, symbol: effectiveSymbol });
                }
                setMetric(m);
                setActiveIdx(null);
              }}
              style={
                active
                  ? { backgroundColor: mCfg.badgeBg, color: mCfg.badgeText }
                  : undefined
              }
              className={`py-1.5 px-1.5 border-2 border-[#182028] font-pixel text-[7px] sm:text-[8px] cursor-pointer transition-transform active:translate-y-0.5 ${
                active
                  ? 'shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_2px_0_#182028]'
                  : 'bg-[#e7e5d6] text-[#182028] hover:bg-[#f2f0e4]'
              }`}
            >
              {active ? '▶ ' : ''}
              {mCfg.label}
            </button>
          );
        })}
      </div>

      {/* Element Picker: Dropdown (for all 118 elements) + Quick-Tap Pills */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <label
            htmlFor="market-chart-element-select"
            className="font-pixel text-[7px] text-[#506070] shrink-0"
          >
            ELEMENT:
          </label>
          <StableElementSelect
            value={effectiveSymbol}
            optionsKey={optionsKey}
            onSelect={handleSelectFromDropdown}
          />
        </div>

        {selectableSymbols.length > 1 && (
          <div className="flex gap-1 overflow-x-auto pb-1">
            {selectableSymbols.slice(0, 14).map((sym) => {
              const def = ELEMENT_BY_SYMBOL[sym];
              if (!def) return null;
              const meta = CATEGORY_META[def.category];
              const isSelected = sym === effectiveSymbol;
              const isMined = activelyMinedSet.has(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    onSelectSymbol(sym);
                    setActiveIdx(null);
                  }}
                  style={
                    isSelected
                      ? { backgroundColor: meta.bg, color: meta.text }
                      : undefined
                  }
                  className={`px-2 py-1 border-2 border-[#182028] font-pixel text-[7px] shrink-0 flex items-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'shadow-[0_2px_0_#182028]'
                      : 'bg-[#e7e5d6] text-[#182028] hover:bg-[#f2f0e4]'
                  }`}
                >
                  {isMined && (
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full bg-[#38c958] border border-[#182028]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{sym}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Retro Oscilloscope Line Graph Display */}
      <div className="retro-screen p-2.5 space-y-2">
        {/* Live / Inspected Readout Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e4054] pb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="px-1.5 py-0.5 border border-[#182028] font-pixel text-[8px] shrink-0"
              style={{ backgroundColor: elMeta.bg, color: elMeta.text }}
            >
              {el.symbol}
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-base font-bold text-white truncate">
                {el.name}{' '}
                <span className="text-sm font-normal text-[#a8c0d8]">
                  • {cfg.shortLabel}
                </span>
              </div>
              <div className="text-xs text-[#8ea8c3]">
                {clampedActiveIdx !== null
                  ? `Point ${formatRelativeAge(displayPoint.t, nowMs)}`
                  : `${series.length} sample${series.length === 1 ? '' : 's'} tracked`}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="font-pixel text-[11px]" style={{ color: cfg.stroke }}>
              {cfg.formatValue(displayVal)}
            </div>
            <div className="text-xs text-[#a8c0d8]">
              {series.length >= 2 && clampedActiveIdx === null ? (
                <span
                  className={
                    delta > 0
                      ? 'text-[#62e37d]'
                      : delta < 0
                      ? 'text-[#ff6b77]'
                      : 'text-[#a8c0d8]'
                  }
                >
                  {delta > 0 ? '▲ +' : delta < 0 ? '▼ -' : '▬ '}
                  {metric === 'price'
                    ? formatCash(Math.abs(Math.round(delta)))
                    : metric === 'rate'
                    ? `${Math.abs(delta).toFixed(2)}/m`
                    : formatCount(Math.abs(Math.round(delta)))}
                  {deltaPct !== null && delta !== 0
                    ? ` (${delta > 0 ? '+' : ''}${Math.round(deltaPct)}%)`
                    : ''}
                </span>
              ) : (
                <span>
                  Lo {cfg.formatAxis(rawMin)} / Hi {cfg.formatAxis(rawMax)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* SVG Line Chart */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-40 block select-none touch-none"
          role="img"
          aria-label={`${el.name} ${cfg.label} over time line graph`}
          onMouseMove={(e) => handleSvgPointer(e.clientX, e.currentTarget)}
          onMouseLeave={() => setActiveIdx(null)}
          onClick={(e) => handleSvgPointer(e.clientX, e.currentTarget)}
          onTouchStart={(e) => {
            if (e.touches[0]) handleSvgPointer(e.touches[0].clientX, e.currentTarget);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) handleSvgPointer(e.touches[0].clientX, e.currentTarget);
          }}
        >
          {/* Plot background */}
          <rect
            x={PAD_L}
            y={PAD_T}
            width={plotW}
            height={plotH}
            fill="#101822"
            stroke="#2e4054"
            strokeWidth="1"
          />

          {/* Horizontal Gridlines & Y-Axis Labels (Max / Mid / Min) */}
          {[
            { val: yMax, y: PAD_T },
            { val: yMid, y: PAD_T + plotH / 2 },
            { val: yMin, y: PAD_T + plotH },
          ].map((tick, i) => (
            <g key={i}>
              <line
                x1={PAD_L}
                y1={tick.y}
                x2={PAD_L + plotW}
                y2={tick.y}
                stroke="#25364a"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={PAD_L - 5}
                y={tick.y + 3}
                textAnchor="end"
                fill="#8ea8c3"
                fontSize="9"
                fontFamily="monospace"
              >
                {cfg.formatAxis(tick.val)}
              </text>
            </g>
          ))}

          {/* Series Area Fill & Line */}
          {coords.length >= 2 ? (
            <>
              <polygon points={areaPointsAttr} fill={cfg.fill} />
              <polyline
                points={linePointsAttr}
                fill="none"
                stroke={cfg.stroke}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          ) : (
            <line
              x1={PAD_L}
              y1={coords[0].y}
              x2={PAD_L + plotW}
              y2={coords[0].y}
              stroke={cfg.stroke}
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}

          {/* Active / Inspected Crosshair & Highlight Dot */}
          {coords[displayIdx] && (
            <g>
              {clampedActiveIdx !== null && (
                <line
                  x1={coords[displayIdx].x}
                  y1={PAD_T}
                  x2={coords[displayIdx].x}
                  y2={PAD_T + plotH}
                  stroke="#a8c0d8"
                  strokeDasharray="2 2"
                  strokeWidth="1"
                />
              )}
              <circle
                cx={coords[displayIdx].x}
                cy={coords[displayIdx].y}
                r="4"
                fill={cfg.stroke}
                stroke="#101822"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-Axis Time Labels */}
          <text
            x={PAD_L}
            y={H - 5}
            textAnchor="start"
            fill="#8ea8c3"
            fontSize="9"
            fontFamily="monospace"
          >
            {startAgeLabel}
          </text>
          {midAgeLabel && (
            <text
              x={PAD_L + plotW / 2}
              y={H - 5}
              textAnchor="middle"
              fill="#8ea8c3"
              fontSize="9"
              fontFamily="monospace"
            >
              {midAgeLabel}
            </text>
          )}
          <text
            x={PAD_L + plotW}
            y={H - 5}
            textAnchor="end"
            fill="#d5e3f2"
            fontSize="9"
            fontFamily="monospace"
          >
            NOW
          </text>
        </svg>

        {/* Bottom Range Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8ea8c3]">
          <span>
            Min: <strong className="text-[#d5e3f2]">{cfg.formatValue(rawMin)}</strong> • Max:{' '}
            <strong className="text-[#d5e3f2]">{cfg.formatValue(rawMax)}</strong>
          </span>
          <span>
            {series.length < 2
              ? 'Sampling every 15s…'
              : 'Tap/drag chart to inspect'}
          </span>
        </div>
      </div>
    </div>
  );
}
