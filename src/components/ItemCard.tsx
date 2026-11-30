import { useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { items, type CounterItem } from '../data';
import { useTooltipOpen } from '../hooks/useTooltipOpen';
import { phaseOf } from '../data/phase';
import { ItemTooltip } from './ItemTooltip';
import { PhaseBadge } from './PhaseBadge';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const GAP = 10;

export function ItemCard({ entry }: { entry: CounterItem }) {
  const item = items[entry.name];
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const [open, show, hide] = useTooltipOpen(tooltipId);

  // Posiciona a legenda ao lado do item sem sair da tela.
  useLayoutEffect(() => {
    const button = buttonRef.current;
    const tooltip = tooltipRef.current;
    if (!open || !button || !tooltip) return;

    const place = () => {
      const anchor = button.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = tooltip;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const clamp = (value: number, max: number) => Math.max(GAP, Math.min(value, max - GAP));

      let left = anchor.right + GAP;
      if (left + width > vw - GAP) left = anchor.left - width - GAP;
      let top = anchor.top;
      if (left < GAP) {
        // Tela estreita: abre abaixo ou acima do item.
        left = clamp(anchor.left, vw - width);
        top = anchor.bottom + GAP;
        if (top + height > vh - GAP) top = anchor.top - height - GAP;
      }
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${clamp(top, vh - height)}px`;
      tooltip.style.visibility = 'visible';
    };
    place();

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    window.addEventListener('keydown', onKey);
    // Reposiciona em vez de fechar: focar pelo teclado também rola a página.
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [open, hide]);

  return (
    <div className="w-32 text-center">
      <button
        ref={buttonRef}
        type="button"
        className={`relative mx-auto flex min-h-32 w-26 flex-col items-center gap-2 rounded-lg bg-(--bg) px-1.5 pt-4 pb-2 text-[#1b1620] shadow-md transition hover:-translate-y-1 hover:shadow-xl ${item.slot}`}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={show}
      >
        <span className="tier-corner absolute top-0 right-0 min-w-7 rounded-tr-lg bg-(--c) pt-0.5 pr-1 pb-1.5 pl-2 text-right text-[11px] font-extrabold text-white">
          {ROMAN[item.tier]}
        </span>
        <img src={item.icon} alt="" loading="lazy" className="size-14 rounded-md object-contain" />
        <span className="text-[13px] leading-tight font-bold">{item.name}</span>
        {entry.inferred && (
          <span
            className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-gold text-xs font-extrabold text-ink"
            title="Item deduzido"
          >
            ?
          </span>
        )}
      </button>
      <div className="mt-2">
        <PhaseBadge phase={phaseOf(item.tier)} />
      </div>
      <p className="mt-1.5 text-xs leading-snug text-muted">{entry.note}</p>
      {open &&
        createPortal(<ItemTooltip ref={tooltipRef} id={tooltipId} item={item} />, document.body)}
    </div>
  );
}
