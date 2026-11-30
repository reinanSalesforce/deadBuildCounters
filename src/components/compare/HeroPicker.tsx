import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { heroes, heroImages } from '../../data';
import type { SlotRef, Teams } from './teams';

interface Props {
  teams: Teams;
  labels: { mine: string; theirs: string; slot: (side: keyof Teams, index: number) => string };
  active: SlotRef;
  onActivate: (slot: SlotRef) => void;
  /** Devolve true se o pop-up deve continuar aberto para a próxima vaga. */
  onPick: (name: string) => boolean;
  onRemove: () => void;
  onClosed: () => void;
}

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

export function HeroPicker({ teams, labels, active, onActivate, onPick, onRemove, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const current = teams[active.side][active.index];
  // Um herói não se repete na mesma partida.
  const taken = new Set([...teams.mine, ...teams.theirs].filter(Boolean));
  const filtered = heroes.filter((h) => normalize(h.hero).includes(normalize(query)));

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  // Fechar sempre pelo próprio <dialog>: o navegador devolve o foco à vaga.
  const close = () => ref.current?.close();

  const handlePick = (name: string) => {
    setQuery('');
    if (!onPick(name)) close();
  };

  // Clique no fundo escuro (fora do conteúdo) fecha.
  const handleBackdrop = (e: MouseEvent) => e.target === ref.current && close();

  return (
    <dialog
      ref={ref}
      onClose={onClosed}
      onClick={handleBackdrop}
      aria-labelledby="picker-title"
      className="m-auto max-h-[88dvh] w-[min(760px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-line bg-panel p-0 text-cream shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm open:flex"
    >
      <div className="border-b border-line p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 id="picker-title" aria-live="polite" className="font-display text-xl font-semibold">
            Escolha:{' '}
            <span className={active.side === 'mine' ? 'text-mint' : 'text-rose-300'}>
              {labels.slot(active.side, active.index)}
            </span>
          </h3>
          <button type="button" onClick={close} className="rounded-lg border border-line px-3 py-1 text-sm hover:border-mint">
            Concluir
          </button>
        </div>

        {/* Vagas dos dois times: mostra o que já foi escolhido e permite saltar entre elas. */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(['mine', 'theirs'] as const).map((side) => (
            <div key={side} className="flex flex-wrap gap-1.5">
              {side === 'theirs' && <span className="self-center px-1 text-xs font-bold text-muted">VS</span>}
              {teams[side].map((value, index) => {
                const selected = side === active.side && index === active.index;
                const ring = side === 'mine' ? 'border-mint' : 'border-rose-400';
                return (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Vaga ${labels.slot(side, index)}`}
                    aria-pressed={selected}
                    title={`${labels.slot(side, index)}${value ? `: ${value}` : ''}`}
                    onClick={() => onActivate({ side, index })}
                    className={`grid size-10 place-items-center overflow-hidden rounded-md border-2 bg-raised text-muted ${selected ? `${ring} ring-2 ring-white/40` : 'border-line'}`}
                  >
                    {value ? <img src={heroImages[value]} alt="" className="size-full object-cover object-top" /> : '?'}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar herói…"
            aria-label="Buscar no pop-up"
            className="min-w-0 flex-1 rounded-lg border border-line bg-raised px-3 py-2 text-sm placeholder:text-muted"
          />
          {current && (
            <button type="button" onClick={onRemove} className="rounded-lg border border-rose-400/60 px-3 text-sm text-rose-300">
              Remover {current}
            </button>
          )}
        </div>
      </div>

      <ul className="grid grid-cols-4 content-start gap-2 overflow-y-auto p-4 sm:grid-cols-6 md:grid-cols-8">
        {filtered.map(({ hero }) => (
          <li key={hero}>
            <button
              type="button"
              disabled={taken.has(hero) && hero !== current}
              aria-pressed={hero === current}
              onClick={() => handlePick(hero)}
              className="relative block w-full overflow-hidden rounded-lg border-2 border-line bg-raised transition enabled:hover:-translate-y-0.5 enabled:hover:border-mint disabled:cursor-not-allowed disabled:opacity-30 disabled:grayscale aria-pressed:border-mint"
            >
              <img src={heroImages[hero]} alt="" className="aspect-3/4 w-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/80 to-transparent px-0.5 pt-4 pb-1 text-[11px] leading-tight font-semibold">
                {hero}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="pb-6 text-center text-muted">Nenhum herói encontrado.</p>}
    </dialog>
  );
}
