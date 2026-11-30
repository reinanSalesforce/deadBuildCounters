import type { ReactNode } from 'react';
import type { CategoryId } from '../data';

/** Cor e símbolo de cada função, para reconhecer o bloco de relance. */
const TONES: Record<CategoryId | 'universal', { bar: string; icon: string }> = {
  universal: { bar: 'bg-mint', icon: '★' },
  control: { bar: 'bg-violet-400', icon: '⛓' },
  antiheal: { bar: 'bg-rose-400', icon: '✚' },
  spirit: { bar: 'bg-fuchsia-400', icon: '✦' },
  gun: { bar: 'bg-amber-400', icon: '⌖' },
  melee: { bar: 'bg-orange-400', icon: '✊' },
  cleanse: { bar: 'bg-sky-400', icon: '⟲' },
  survive: { bar: 'bg-lime-400', icon: '⛨' },
  escape: { bar: 'bg-teal-300', icon: '➶' },
  damage: { bar: 'bg-red-500', icon: '⚔' },
};

interface Props {
  tone: CategoryId | 'universal';
  title: string;
  description?: string;
  children: ReactNode;
}

export function Panel({ tone, title, description, children }: Props) {
  const { bar, icon } = TONES[tone];
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel">
      <div className={`h-1 ${bar}`} />
      <div className="p-4">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md bg-raised text-sm">
            {icon}
          </span>
          {title}
        </h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        <ul className="mt-4 flex flex-wrap items-start justify-center gap-x-3 gap-y-5 sm:justify-start">{children}</ul>
      </div>
    </div>
  );
}
