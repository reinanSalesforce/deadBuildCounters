import { heroes, items } from '../../data';
import { matchups, matchupsDate, suggestItems } from '../../data/compare';
import { MatchupList, PhaseSuggestions, Score } from './Results';
import type { Teams } from './teams';
import { TeamSlots } from './TeamSlots';

const LABELS = {
  mine: 'Minha line',
  theirs: 'Line inimiga',
  slot: (side: keyof Teams, index: number) =>
    side === 'mine' ? (index === 0 ? 'Você' : 'Parceiro') : `Inimigo ${index + 1}`,
};

export function LaneCompare({ teams, onChange }: { teams: Teams; onChange: (teams: Teams) => void }) {
  const mine = teams.mine.filter(Boolean);
  const theirs = teams.theirs.filter(Boolean);
  const list = matchups('lane', mine, theirs);
  const suggestions = suggestItems(theirs);
  const early = suggestions.filter((s) => s.phase === 'early');
  const covered = new Set(early.flatMap((s) => s.against.map((a) => a.hero)));
  const uncovered = theirs.filter((hero) => !covered.has(hero));

  return (
    <section aria-labelledby="lane-title">
      <h2 id="lane-title" className="font-display text-3xl font-bold tracking-wide">
        Comparar <span className="text-mint">line</span>
      </h2>
      <p className="mt-1 text-muted">Escolha quem está na sua line e quem está do outro lado.</p>
      <TeamSlots teams={teams} labels={LABELS} onChange={onChange} />

      {theirs.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line py-6 text-center text-muted">
          Escolha pelo menos um inimigo.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {list.length > 0 ? (
            <div className="space-y-3">
              <Score list={list} title="Vitória média da sua line nesses confrontos" />
              <MatchupList list={list} />
              <p className="text-xs text-muted">
                Taxa de vitória da partida quando os dois heróis dividiram a line, nos 30 dias até {matchupsDate}{' '}
                (deadlock-api.com). Mostra tendência; não decide o jogo.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted">Escolha o seu herói para ver as chances do confronto.</p>
          )}

          <div className="rounded-xl border border-gold/50 bg-gold/5 p-4">
            <h3 className="font-display text-xl font-semibold">Dá para counterar de início?</h3>
            <p className="mt-1">
              {early.length === 0
                ? 'Não há counter barato indicado: jogue seguro e prepare os itens de meio de jogo.'
                : uncovered.length === 0
                  ? `Sim. Comece por ${early
                      .slice(0, 2)
                      .map((s) => `${s.name} (${items[s.name].cost.toLocaleString('pt-BR')} almas)`)
                      .join(' e ')}.`
                  : `Em parte: não há item de início indicado contra ${uncovered.join(' e ')}.`}
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted">
              {heroes
                .filter((h) => theirs.includes(h.hero))
                .flatMap((h) =>
                  h.tips.map((tip) => (
                    <li key={`${h.hero}-${tip}`}>
                      <b className="text-cream">{h.hero}:</b> {tip}
                    </li>
                  )),
                )}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-xl font-semibold">O que comprar contra essa line</h3>
            <PhaseSuggestions suggestions={suggestions} total={theirs.length} limit={6} />
          </div>
        </div>
      )}
    </section>
  );
}
