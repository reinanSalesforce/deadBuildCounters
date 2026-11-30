import { useState } from 'react';
import { heroImages } from '../../data';
import { HeroPicker } from './HeroPicker';
import { nextEmptySlot, type SlotRef, type Teams } from './teams';

interface Props {
  teams: Teams;
  labels: { mine: string; theirs: string; slot: (side: keyof Teams, index: number) => string };
  onChange: (teams: Teams) => void;
}

const SIDES = ['mine', 'theirs'] as const;

export function TeamSlots({ teams, labels, onChange }: Props) {
  /** Vaga que o pop-up está preenchendo; null = pop-up fechado. */
  const [active, setActive] = useState<SlotRef | null>(null);

  const setHero = (slot: SlotRef, name: string): Teams => {
    const next = { ...teams, [slot.side]: teams[slot.side].map((v, i) => (i === slot.index ? name : v)) };
    onChange(next);
    return next;
  };

  return (
    <div className="mt-5">
      <div className="grid gap-4 lg:grid-cols-2">
        {SIDES.map((side) => (
          <fieldset
            key={side}
            className={`rounded-xl border bg-panel p-4 ${side === 'mine' ? 'border-mint/50' : 'border-rose-400/50'}`}
          >
            <legend className={`px-2 font-display text-lg font-semibold ${side === 'mine' ? 'text-mint' : 'text-rose-300'}`}>
              {labels[side]}
            </legend>
            <div className={teams[side].length > 2 ? 'grid grid-cols-3 justify-items-center gap-3' : 'flex justify-center gap-3'}>
              {teams[side].map((value, index) => (
                // As posições são fixas: o índice identifica a vaga.
                <button
                  key={index}
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`${labels.slot(side, index)}: ${value || 'escolher herói'}`}
                  onClick={() => setActive({ side, index })}
                  className="group w-full max-w-24 text-center text-xs"
                >
                  <span className="block text-muted">{labels.slot(side, index)}</span>
                  <span
                    className={`mx-auto mt-1 grid aspect-square w-full place-items-center overflow-hidden rounded-xl border-2 bg-raised text-3xl text-muted transition group-hover:-translate-y-0.5 group-hover:border-mint ${value ? 'border-line' : 'border-dashed border-line'}`}
                  >
                    {value ? <img src={heroImages[value]} alt="" className="size-full object-cover object-top" /> : '?'}
                  </span>
                  <span className={`mt-1 block truncate font-semibold ${value ? 'text-cream' : 'text-muted'}`}>
                    {value || 'Escolher'}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange({ mine: teams.mine.map(() => ''), theirs: teams.theirs.map(() => '') })}
        className="mt-3 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-mint"
      >
        Limpar seleção
      </button>

      {active && (
        <HeroPicker
          teams={teams}
          labels={labels}
          active={active}
          onActivate={setActive}
          onPick={(name) => {
            const wasEmpty = !teams[active.side][active.index];
            const next = setHero(active, name);
            // Vaga vazia: segue para a próxima. Troca de herói (ou time completo): fecha.
            const following = wasEmpty ? nextEmptySlot(next, active) : null;
            if (following) setActive(following);
            return following !== null;
          }}
          onRemove={() => setHero(active, '')}
          onClosed={() => setActive(null)}
        />
      )}
    </div>
  );
}
