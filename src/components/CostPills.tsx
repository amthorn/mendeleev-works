import { ELEMENT_BY_SYMBOL } from '../data/elements';
import { COMPOUND_BY_ID } from '../data/foundryConfig';
import { UPGRADE_BY_ID } from '../data/gameConfig';
import { getMaxPowerMW } from '../engine/gameEngine';
import type { CompoundId, GameState, ResourceCost } from '../types/game';
import { formatCash } from '../utils/format';

interface CostPillsProps {
  cost: ResourceCost;
  state: GameState;
  onInspectElement?: (symbol: string) => void;
  onInspectCompound?: (compoundId: CompoundId) => void;
}

const MET_CLASS =
  'bg-[#2fd657] border-[#0c4a1c] text-[#04240d] shadow-[inset_0_2px_0_#9effb5,0_2px_0_#0c4a1c]';
const UNMET_CLASS =
  'bg-[#eb3b49] border-[#5c0b12] text-white shadow-[inset_0_2px_0_#ff9ca4,0_2px_0_#5c0b12]';

export function CostPills({
  cost,
  state,
  onInspectElement,
  onInspectCompound,
}: CostPillsProps) {
  const maxPower = getMaxPowerMW(state);

  return (
    <div className="flex flex-wrap gap-1.5 text-base leading-snug">
      {cost.cash !== undefined && cost.cash > 0 && (() => {
        const ok = state.cash >= cost.cash;
        return (
          <span
            className={`px-2 py-0.5 border-2 font-retro text-base font-bold ${
              ok ? MET_CLASS : UNMET_CLASS
            }`}
          >
            {ok ? '✓ ' : '✗ '}
            {formatCash(cost.cash)}
          </span>
        );
      })()}

      {cost.elements &&
        Object.entries(cost.elements).map(([sym, req]) => {
          const have = state.inventory[sym] ?? 0;
          const ok = have >= req;
          const el = ELEMENT_BY_SYMBOL[sym];
          const label = el ? `${el.name} (${sym})` : sym;
          const colorClass = ok ? MET_CLASS : UNMET_CLASS;

          if (onInspectElement) {
            return (
              <button
                key={sym}
                type="button"
                onClick={() => onInspectElement(sym)}
                title={`View ${label} on the Periodic Table`}
                className={`px-2 py-0.5 border-2 font-retro text-base font-bold cursor-pointer underline decoration-dotted underline-offset-2 transition-transform active:translate-y-0.5 hover:brightness-95 ${colorClass}`}
              >
                {ok ? '✓ ' : '✗ '}
                {have}/{req} {label} ▸
              </button>
            );
          }

          return (
            <span
              key={sym}
              className={`px-2 py-0.5 border-2 font-retro text-base font-bold ${colorClass}`}
            >
              {ok ? '✓ ' : '✗ '}
              {have}/{req} {label}
            </span>
          );
        })}

      {cost.compounds &&
        Object.entries(cost.compounds).map(([cid, req]) => {
          if (!req) return null;
          const key = cid as CompoundId;
          const have = state.compounds?.[key] ?? 0;
          const ok = have >= req;
          const def = COMPOUND_BY_ID[key];
          const label = def ? `${def.name} (${def.formula})` : cid;
          const colorClass = ok ? MET_CLASS : UNMET_CLASS;

          if (onInspectCompound) {
            return (
              <button
                key={cid}
                type="button"
                onClick={() => onInspectCompound(key)}
                title={`Craft ${label} in the Foundry`}
                className={`px-2 py-0.5 border-2 font-retro text-base font-bold cursor-pointer underline decoration-dotted underline-offset-2 transition-transform active:translate-y-0.5 hover:brightness-95 ${colorClass}`}
              >
                {ok ? '✓ ' : '✗ '}
                {have}/{req} {label} ▸
              </button>
            );
          }

          return (
            <span
              key={cid}
              className={`px-2 py-0.5 border-2 font-retro text-base font-bold ${colorClass}`}
            >
              {ok ? '✓ ' : '✗ '}
              {have}/{req} {label}
            </span>
          );
        })}

      {cost.minUpgrade && (() => {
        const cur = state.upgrades[cost.minUpgrade.id] ?? 0;
        const ok = cur >= cost.minUpgrade.level;
        const name = UPGRADE_BY_ID[cost.minUpgrade.id].name;
        return (
          <span
            className={`px-2 py-0.5 border-2 font-retro text-base font-bold ${
              ok ? MET_CLASS : UNMET_CLASS
            }`}
          >
            {ok ? '✓ ' : '✗ '}
            {name} Lv.{cost.minUpgrade.level}
          </span>
        );
      })()}

      {cost.minPowerCapacity !== undefined && (() => {
        const ok = maxPower >= cost.minPowerCapacity;
        return (
          <span
            className={`px-2 py-0.5 border-2 font-retro text-base font-bold ${
              ok ? MET_CLASS : UNMET_CLASS
            }`}
          >
            {ok ? '✓ ' : '✗ '}
            {cost.minPowerCapacity} MW Grid
          </span>
        );
      })()}
    </div>
  );
}
