import { useId, useLayoutEffect, useRef } from 'react';
import { useTooltipOpen } from './useTooltipOpen';

const GAP = 10;

/** Abre a legenda ao lado do botão do item, sem deixar sair da tela. */
export function useItemTooltip() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const [open, show, hide] = useTooltipOpen(tooltipId);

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
    window.addEventListener('scroll', place, { passive: true, capture: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', place, { capture: true });
      window.removeEventListener('resize', place);
    };
  }, [open, hide]);

  // Dentro de um <dialog> modal a legenda precisa ficar nele, senão aparece por trás.
  const container = () => buttonRef.current?.closest('dialog') ?? document.body;

  return { open, show, hide, buttonRef, tooltipRef, tooltipId, container };
}
