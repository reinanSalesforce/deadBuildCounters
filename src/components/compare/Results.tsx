import { heroImages } from '../../data';
import { average, verdict, type Matchup, type Suggestion } from '../../data/compare';
import { PHASES, type Phase } from '../../data/phase';
import { ItemCard } from '../ItemCard';
import { PhaseBadge } from '../PhaseBadge';

const TONE = {
  good: { text: 'Favorável', style: 'border-emerald-400/60 bg-emerald-400/10 text-emerald-300' },
  even: { text: 'Equilibrado', style: 'border-amber-300/60 bg-amber-300/10 text-amber-200' },
  bad: { text: 'Difícil', style: 'border-rose-400/60 bg-rose-400/10 text-rose-300' },
};

const percent = (value: number) => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

export function Score({ list, title }: { list: Matchup[]; title: string }) {
  const value = average(list);
  if (value === null) return null;
  const { text, style } = TONE[verdict(value)];
  return (
    <div className={`rounded-xl border p-4 text-center ${style}`}>
      <p className="text-sm">{title}</p>
      <p className="font-display text-4xl font-bold">{percent(value)}</p>
      <p className="font-semibold">{text}</p>
    </div>
  );
}

export function MatchupList({ list }: { list: Matchup[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {list.map(({ hero, enemy, winRate, games }) => {
        const { text, style } = TONE[verdict(winRate)];
        return (
          <li key={`${hero}-${enemy}`} className="flex items-center gap-2 rounded-lg border border-line bg-panel p-2">
            <img src={heroImages[hero]} alt="" className="size-10 rounded-md object-cover object-top" />
            <span className="text-xs text-muted">x</span>
            <img src={heroImages[enemy]} alt="" className="size-10 rounded-md object-cover object-top" />
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-semibold">
                {hero} x {enemy}
              </p>
              <p className="text-muted">{games.toLocaleString('pt-BR')} partidas</p>
            </div>
            <span className={`rounded-md border px-2 py-1 text-center text-xs font-bold ${style}`}>
              {percent(winRate)}
              <span className="block font-normal">{text}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Um bloco por momento de compra, com os itens que cobrem mais inimigos primeiro. */
export function PhaseSuggestions({ suggestions, total, limit }: { suggestions: Suggestion[]; total: number; limit: number }) {
  return (
    <div className="space-y-4">
      {(Object.keys(PHASES) as Phase[]).map((phase) => {
        const list = suggestions.filter((s) => s.phase === phase).slice(0, limit);
        return (
          <div key={phase} className="rounded-xl border border-line bg-panel p-4">
            <h4 className="flex items-center gap-2 font-display text-lg font-semibold">
              <PhaseBadge phase={phase} /> {PHASES[phase].label}
            </h4>
            {list.length === 0 ? (
              <p className="mt-2 text-sm text-muted">O vídeo não indica item deste momento contra essa escolha.</p>
            ) : (
              <ul className="mt-4 flex flex-wrap items-start justify-center gap-x-3 gap-y-5 sm:justify-start">
                {list.map((s) => (
                  <li key={s.name}>
                    <ItemCard
                      entry={{
                        name: s.name,
                        note: `Contra ${s.against.length} de ${total}: ${s.against.map((a) => (a.inferred ? `${a.hero} (deduzido)` : a.hero)).join(', ')}`,
                        inferred: s.against.every((a) => a.inferred),
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
