import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { items, type Item, type Slot } from '../../data';
import { shopItems, SLOT_LABELS } from '../../data/build';
import { useDropZone } from './useDropZone';
import { ShopTile } from './ShopTile';

interface Props {
  /** Itens que já estão na build. */
  selected: string[];
  onToggle: (name: string) => void;
  onPlace: (name: string) => void;
  onClosed: () => void;
}

const TABS: { id: Slot | null; label: string; symbol: string; style: string }[] = [
  { id: null, label: 'Todos', symbol: '▦', style: 'bg-[#b9b3a2]' },
  { id: 'weapon', label: SLOT_LABELS.weapon, symbol: '⌖', style: 'bg-amber-400' },
  { id: 'spirit', label: SLOT_LABELS.spirit, symbol: '✦', style: 'bg-violet-400' },
  { id: 'vitality', label: SLOT_LABELS.vitality, symbol: '✚', style: 'bg-lime-400' },
];

const COLUMN: Record<Slot, string> = { weapon: 'bg-[#6e5c3a]/45', spirit: 'bg-[#5d4767]/45', vitality: 'bg-[#4b6138]/45' };
const COSTS = [...new Set(shopItems.map((i) => i.cost))];

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export function ShopDialog({ selected, onToggle, onPlace, onClosed }: Props) {
  const { over, handlers } = useDropZone(onPlace);
  const ref = useRef<HTMLDialogElement>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [cost, setCost] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  const close = () => ref.current?.close();
  const handleBackdrop = (e: MouseEvent) => e.target === ref.current && close();

  const term = normalize(query);
  const inBuild = new Set(selected);
  const filtered = shopItems.filter(
    (item) =>
      (slot === null || item.slot === slot) &&
      (cost === null || item.cost === cost) &&
      // Busca pelo nome em inglês ou em português.
      (normalize(item.name).includes(term) || normalize(item.namePt).includes(term)),
  );
  const columns: Slot[] = slot ? [slot] : ['weapon', 'spirit', 'vitality'];

  const tiles = (list: Item[]) => (
    <ul className={`grid content-start gap-1.5 ${slot ? 'grid-cols-4 sm:grid-cols-8 lg:grid-cols-10' : 'grid-cols-4'}`}>
      {list.map((item) => (
        <li key={item.name} className="flex flex-col">
          <ShopTile name={item.name} selected={inBuild.has(item.name)} onClick={onToggle} />
        </li>
      ))}
    </ul>
  );

  return (
    <dialog
      ref={ref}
      onClose={onClosed}
      onClick={handleBackdrop}
      aria-labelledby="shop-title"
      className="m-auto h-[94dvh] max-h-none w-[min(1180px,calc(100vw-12px))] max-w-none flex-col overflow-hidden rounded-xl border border-line bg-panel p-0 text-cream shadow-2xl backdrop:bg-black/75 open:flex"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-black/40 bg-[#5c574b] px-3 py-2">
        <h3 id="shop-title" className="mr-2 font-display text-xl font-bold tracking-wide uppercase">
          Loja
        </h3>
        <div role="group" aria-label="Preço" className="flex flex-wrap gap-1">
          {[null, ...COSTS].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={cost === value}
              onClick={() => setCost(value)}
              className="rounded-md bg-black/25 px-2.5 py-1 text-sm font-bold hover:bg-black/40 aria-pressed:bg-mint aria-pressed:text-ink"
            >
              {value ? value.toLocaleString('pt-BR') : 'Tudo'}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar item…"
          aria-label="Buscar item"
          className="min-w-32 flex-1 rounded-md border border-black/40 bg-black/30 px-3 py-1 text-sm placeholder:text-cream/60"
        />
        <button type="button" onClick={close} className="rounded-md bg-black/30 px-3 py-1 text-sm font-semibold hover:bg-black/50">
          Concluir
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div role="group" aria-label="Categoria" className="flex gap-1 bg-[#4a463d] p-1.5 sm:flex-col">
          {TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={slot === tab.id}
              aria-label={tab.label}
              title={tab.label}
              onClick={() => setSlot(tab.id)}
              className={`grid h-10 flex-1 place-items-center rounded-md text-xl text-ink opacity-55 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-white sm:size-11 sm:flex-none ${tab.style}`}
            >
              {tab.symbol}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#776f5f] px-2 pb-4">
          {filtered.length === 0 && <p className="py-10 text-center">Nenhum item encontrado.</p>}
          {COSTS.map((value) => {
            const tier = filtered.filter((item) => item.cost === value);
            if (tier.length === 0) return null;
            return (
              <div key={value} className="mt-3">
                <h4 className="border-b border-black/40 font-display text-lg font-bold">{value.toLocaleString('pt-BR')}</h4>
                <div className={`mt-2 grid items-stretch gap-2 ${slot ? '' : 'md:grid-cols-3'}`}>
                  {columns.map((column) => (
                    <div key={column} aria-label={SLOT_LABELS[column]} className={`rounded-lg p-1.5 ${COLUMN[column]}`}>
                      {tiles(tier.filter((item) => item.slot === column))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        role="region"
        aria-label="Sua build"
        {...handlers}
        className={`border-t-2 p-2 ${over ? 'border-white bg-[#4f6a58]' : 'border-black/40 bg-[#3d3a32]'}`}
      >
        <p className="text-xs text-cream/70">Clique em um item para adicionar, ou arraste até aqui.</p>
        <div className="mt-1 flex min-h-10 flex-wrap items-center gap-1">
          <b className="mr-1 text-sm">Sua build ({selected.length})</b>
          {selected.map((name) => (
            <img key={name} src={items[name].icon} alt={name} title={name} className="size-8 rounded" />
          ))}
        </div>
      </div>
    </dialog>
  );
}
