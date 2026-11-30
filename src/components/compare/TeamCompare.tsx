import { CATEGORY_LABELS, universal } from '../../data';
import { average, matchups, matchupsDate, suggestItems, threats } from '../../data/compare';
import { ItemCard } from '../ItemCard';
import { PhaseSuggestions, Score } from './Results';
import type { Teams } from './teams';
import { TeamSlots } from './TeamSlots';

const LABELS = {
  mine: 'Meu time',
  theirs: 'Time inimigo',
  slot: (side: keyof Teams, index: number) =>
    side === 'mine' ? (index === 0 ? 'Você' : `Aliado ${index}`) : `Inimigo ${index + 1}`,
};

export function TeamCompare({ teams, onChange }: { teams: Teams; onChange: (teams: Teams) => void }) {
  const mine = teams.mine.filter(Boolean);
  const theirs = teams.theirs.filter(Boolean);
  const list = matchups('match', mine, theirs);

  // Pior confronto de cada aliado, para saber de quem se cuidar.
  const worst = mine.flatMap((hero) => {
    const own = list.filter((m) => m.hero === hero).sort((a, b) => a.winRate - b.winRate);
    return own.length ? [{ ...own[0], overall: average(own)! }] : [];
  });

  return (
    <section aria-labelledby="team-title">
      <h2 id="team-title" className="font-display text-3xl font-bold tracking-wide">
        Comparar <span className="text-mint">time</span>
      </h2>
      <p className="mt-1 text-muted">Monte os dois times (6 x 6). Também funciona com a seleção incompleta.</p>
      <TeamSlots teams={teams} labels={LABELS} onChange={onChange} />

      {theirs.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line py-6 text-center text-muted">
          Escolha pelo menos um inimigo.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {list.length > 0 && (
            <div className="space-y-3">
              <Score list={list} title="Média dos confrontos entre os dois times" />
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {worst.map((w) => (
                  <li key={w.hero} className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">
                    <b>{w.hero}</b>: média de {w.overall.toFixed(1).replace('.', ',')}%
                    <span className="block text-muted">
                      Confronto mais difícil: {w.enemy} ({w.winRate.toFixed(1).replace('.', ',')}%)
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted">
                Média das taxas herói contra herói nos 30 dias até {matchupsDate}{' '}
                (deadlock-api.com). Não considera
                combinações entre aliados, então não prevê o resultado.
              </p>
            </div>
          )}

          <div className="rounded-xl border border-line bg-panel p-4">
            <h3 className="font-display text-xl font-semibold">O que o time inimigo exige</h3>
            <ul className="mt-3 space-y-2">
              {threats(theirs).map((t) => (
                <li key={t.category}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="font-semibold">{CATEGORY_LABELS[t.category]}</span>
                    <span className="shrink-0 text-muted">
                      {t.heroes.length} de {theirs.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-raised">
                    <div className="h-2 rounded-full bg-mint" style={{ width: `${(t.heroes.length / theirs.length) * 100}%` }} />
                  </div>
                  <p className="text-xs text-muted">{t.heroes.join(', ')}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-xl font-semibold">Itens para fazer contra esse time</h3>
            <PhaseSuggestions suggestions={suggestItems(theirs)} total={theirs.length} limit={8} />
          </div>

          <div className="rounded-xl border border-line bg-panel p-4">
            <h3 className="font-display text-xl font-semibold">Sempre úteis</h3>
            <ul className="mt-3 flex flex-wrap gap-3">
              {universal.map((entry) => (
                <li key={entry.name}>
                  <ItemCard entry={entry} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
