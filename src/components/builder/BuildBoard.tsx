import { consumedBy } from '../../data/build';
import { ShopTile } from './ShopTile';
import { useDropZone } from './useDropZone';

interface Props {
  names: string[];
  onAdd: () => void;
  onPlace: (name: string, before?: string) => void;
  onShift: (name: string, step: -1 | 1) => void;
  onRemove: (name: string) => void;
}

const SMALL = 'flex-1 rounded bg-black/30 py-0.5 text-xs hover:bg-black/60';

export function BuildBoard({ names, onAdd, onPlace, onShift, onRemove }: Props) {
  const { over, handlers } = useDropZone((name) => onPlace(name));
  const consumed = consumedBy(names);

  return (
    <div
      role="region"
      aria-label="Itens da build"
      {...handlers}
      className={`mt-4 rounded-xl border bg-panel p-3 transition ${over ? 'border-mint bg-mint/10' : 'border-line'}`}
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
        {names.map((name) => (
          <DraggableSlot
            key={name}
            name={name}
            caption={consumed.has(name) ? `vira ${consumed.get(name)}` : undefined}
            onDropBefore={(dragged) => onPlace(dragged, name)}
            onShift={onShift}
            onRemove={onRemove}
          />
        ))}
        <li>
          <button
            type="button"
            onClick={onAdd}
            aria-label="Adicionar item"
            aria-haspopup="dialog"
            className="grid aspect-square w-full place-items-center rounded-md border-2 border-dashed border-line text-4xl text-muted hover:border-mint hover:text-mint"
          >
            +
          </button>
        </li>
      </ul>
    </div>
  );
}

function DraggableSlot({
  name,
  caption,
  onDropBefore,
  onShift,
  onRemove,
}: {
  name: string;
  caption?: string;
  onDropBefore: (dragged: string) => void;
  onShift: (name: string, step: -1 | 1) => void;
  onRemove: (name: string) => void;
}) {
  const { over, handlers } = useDropZone(onDropBefore);
  return (
    <li {...handlers} className={`flex flex-col rounded-md ${over ? 'outline-2 outline-mint' : ''}`}>
      <ShopTile name={name} caption={caption} />
      {/* Alternativa ao arrastar, para toque e teclado. */}
      <div className="mt-1 flex gap-0.5">
        <button type="button" onClick={() => onShift(name, -1)} aria-label={`Mover ${name} para antes`} className={SMALL}>
          ‹
        </button>
        <button type="button" onClick={() => onRemove(name)} aria-label={`Remover ${name}`} className={`${SMALL} text-rose-300`}>
          ✕
        </button>
        <button type="button" onClick={() => onShift(name, 1)} aria-label={`Mover ${name} para depois`} className={SMALL}>
          ›
        </button>
      </div>
    </li>
  );
}
