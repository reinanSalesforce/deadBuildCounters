import { memo } from 'react';
import { heroes, heroImages } from '../data';
import { alwaysGood, essentialGroups, type Essential } from '../data/essentials';
import { ItemCard } from './ItemCard';
import { Panel } from './Panel';
import { PhaseLegend } from './PhaseBadge';

export const Essentials = memo(function Essentials({ onSelect }: { onSelect: (name: string) => void }) {
  return (
    <section aria-labelledby="essentials-title">
      <h2 id="essentials-title" className="font-display text-3xl font-bold tracking-wide">
        Itens universais: <span className="text-mint">por onde começar</span>
      </h2>
      <p className="mt-1 text-muted">
        Os itens que mais se repetem entre os {heroes.length} heróis, separados pela função. Clique em um herói para ver os
        counters dele.
      </p>

      <PhaseLegend />

      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <Panel tone="universal" title="Servem contra qualquer herói">
          {alwaysGood.map((entry) => (
            <li key={entry.name}>
              <ItemCard entry={entry} />
            </li>
          ))}
        </Panel>

        {essentialGroups.map((group) => (
          <Panel key={group.title} tone={group.tone} title={group.title} description={group.description}>
            {group.items.map((essential) => (
              <li key={essential.name}>
                <EssentialItem essential={essential} onSelect={onSelect} />
              </li>
            ))}
          </Panel>
        ))}
      </div>
    </section>
  );
});

function EssentialItem({ essential, onSelect }: { essential: Essential; onSelect: (name: string) => void }) {
  const { name, kind, heroNames, inferredCount } = essential;
  return (
    <div className="w-32">
      <ItemCard entry={{ name, note: kind }} />
      <details className="mt-2 text-center text-xs">
        <summary className="rounded-md bg-raised py-1 font-semibold text-mint hover:brightness-125">
          Contra {heroNames.length} heróis
        </summary>
        {inferredCount > 0 && <small className="mt-1 block text-muted">{inferredCount} deles deduzidos</small>}
        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {heroNames.map((hero) => (
            <HeroChip key={hero} name={hero} onSelect={onSelect} />
          ))}
        </div>
      </details>
    </div>
  );
}

function HeroChip({ name, onSelect }: { name: string; onSelect: (name: string) => void }) {
  const handleClick = () => onSelect(name);
  return (
    <button
      type="button"
      title={name}
      aria-label={`Counters de ${name}`}
      onClick={handleClick}
      className="size-9 overflow-hidden rounded-md border border-line bg-raised hover:border-mint"
    >
      <img src={heroImages[name]} alt="" loading="lazy" className="size-full object-cover object-top" />
    </button>
  );
}
