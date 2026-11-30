import { useState } from 'react';
import type { Slot } from '../../data';
import { emptyBuild, placeItem, removeItem, shiftItem, SLOT_LABELS, summarize } from '../../data/build';
import { useBuild } from '../../hooks/useBuild';
import { BuildBoard } from './BuildBoard';
import { ShopDialog } from './ShopDialog';

export function BuildPlanner() {
  const [build, setBuild] = useBuild();
  const [shopOpen, setShopOpen] = useState(false);
  const summary = summarize(build);

  const place = (name: string, before?: string) => setBuild((b) => placeItem(b, name, before));
  const remove = (name: string) => setBuild((b) => removeItem(b, name));
  const shift = (name: string, step: -1 | 1) => setBuild((b) => shiftItem(b, name, step));
  const toggle = (name: string) =>
    setBuild((b) => (b.items.includes(name) ? removeItem(b, name) : placeItem(b, name)));

  return (
    <section aria-labelledby="build-title">
      <h2 id="build-title" className="font-display text-3xl font-bold tracking-wide">
        Montar <span className="text-mint">build</span>
      </h2>
      <p className="mt-1 text-muted">
        Use o + para abrir a loja. Arraste os itens para mudar a ordem. A build fica salva neste navegador.
      </p>

      <div role="group" aria-label="Resumo da build" className="mt-5 rounded-xl border border-mint/50 bg-panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={build.name}
            onChange={(e) => setBuild({ ...build, name: e.target.value })}
            placeholder="Nome da build (ex.: Haze bala)"
            aria-label="Nome da build"
            maxLength={60}
            className="min-w-52 flex-1 rounded-lg border border-line bg-raised px-3 py-2 font-display text-lg placeholder:text-muted"
          />
          <p>
            <span className="font-display text-3xl font-bold text-mint">{summary.souls.toLocaleString('pt-BR')}</span> almas
          </p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {(Object.keys(SLOT_LABELS) as Slot[]).map((slot) => (
            <span key={slot} className={`rounded-md bg-(--bg) px-2 py-1 font-semibold text-[#1b1620] ${slot}`}>
              {SLOT_LABELS[slot]}: {summary.perSlot[slot]}
            </span>
          ))}
          <span className="text-muted">
            {summary.owned} itens no inventário, {summary.active} ativos
          </span>
          {(build.items.length > 0 || build.name) && (
            <button
              type="button"
              onClick={() => window.confirm('Apagar a build inteira?') && setBuild(emptyBuild)}
              className="ml-auto rounded-lg border border-rose-400/60 px-3 py-1 text-rose-300 hover:bg-rose-400/10"
            >
              Limpar build
            </button>
          )}
        </div>
      </div>

      <BuildBoard
        names={build.items}
        onAdd={() => setShopOpen(true)}
        onPlace={place}
        onShift={shift}
        onRemove={remove}
      />

      {shopOpen && (
        <ShopDialog
          selected={build.items}
          onToggle={toggle}
          onPlace={place}
          onClosed={() => setShopOpen(false)}
        />
      )}
    </section>
  );
}
