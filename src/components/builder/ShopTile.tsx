import type { DragEvent } from 'react';
import { createPortal } from 'react-dom';
import { items } from '../../data';
import { useItemTooltip } from '../../hooks/useItemTooltip';
import { ItemTooltip } from '../ItemTooltip';

interface Props {
  name: string;
  /** true quando o item já está na build (só na loja). */
  selected?: boolean;
  /** Texto de apoio sob o item, como "vira parte de…". */
  caption?: string;
  onClick?: (name: string) => void;
}

/** Quadro do item no estilo da loja do jogo; pode ser arrastado. */
export function ShopTile({ name, selected, caption, onClick }: Props) {
  const item = items[name];
  const { open, show, hide, buttonRef, tooltipRef, tooltipId, container } = useItemTooltip();
  const isActive = item.sections.some((s) => s.type === 'active');

  const handleDragStart = (e: DragEvent) => {
    hide();
    e.dataTransfer.setData('text/plain', name);
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        draggable
        onDragStart={handleDragStart}
        aria-pressed={selected}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={() => {
          show();
          onClick?.(name);
        }}
        className={`relative flex w-full cursor-grab flex-col overflow-hidden rounded-md bg-[#33332d] text-center text-white shadow-md ring-white/70 transition hover:-translate-y-0.5 hover:ring-2 active:cursor-grabbing aria-pressed:ring-3 aria-pressed:ring-mint ${item.slot}`}
      >
        <span className="grid aspect-square w-full place-items-center bg-(--dark)">
          <img src={item.icon} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
        </span>
        <span className="flex min-h-8 grow items-center justify-center border-t-2 border-(--c) px-0.5 text-[10px] leading-tight font-bold">
          {item.name}
        </span>
        {isActive && (
          <span className="absolute top-0 right-0 rounded-bl-md bg-black/80 px-1 text-[8px] font-bold text-mint">ATIVO</span>
        )}
        {selected && (
          <span className="absolute top-0 left-0 grid size-5 place-items-center rounded-br-md bg-mint text-xs font-extrabold text-ink">
            ✓
          </span>
        )}
      </button>
      {caption && <p className="mt-1 text-center text-[10px] leading-tight text-muted">{caption}</p>}
      {open && createPortal(<ItemTooltip ref={tooltipRef} id={tooltipId} item={item} />, container())}
    </>
  );
}
