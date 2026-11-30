import { heroes, items, universal, type CategoryId } from '.';
import matchupsJson from './matchups.json';
import { phaseOf, type Phase } from './phase';

type Table = Record<string, Record<string, [winRate: number, games: number] | undefined> | undefined>;

export type Scope = 'lane' | 'match';

export const matchupsDate: string = matchupsJson.fetchedAt.split('-').reverse().join('/');
const tables = { lane: matchupsJson.lane, match: matchupsJson.match } as unknown as Record<Scope, Table>;

export interface Matchup {
  hero: string;
  enemy: string;
  winRate: number;
  games: number;
}

export const matchup = (scope: Scope, hero: string, enemy: string): Matchup | null => {
  const row = tables[scope][hero]?.[enemy];
  return row ? { hero, enemy, winRate: row[0], games: row[1] } : null;
};

export const matchups = (scope: Scope, mine: string[], theirs: string[]): Matchup[] =>
  mine.flatMap((hero) => theirs.flatMap((enemy) => matchup(scope, hero, enemy) ?? []));

export const average = (list: Matchup[]): number | null =>
  list.length ? list.reduce((sum, m) => sum + m.winRate, 0) / list.length : null;

/** Diferenças de até 2 pontos em torno de 50% são tratadas como equilíbrio. */
export const verdict = (winRate: number): 'good' | 'even' | 'bad' =>
  winRate >= 52 ? 'good' : winRate <= 48 ? 'bad' : 'even';

export interface Suggestion {
  name: string;
  phase: Phase;
  /** Inimigos escolhidos que este item countera. */
  against: { hero: string; note: string; inferred: boolean }[];
}

const universalNames = new Set(universal.map((u) => u.name));

/** Itens contra o grupo inimigo, do que cobre mais heróis para o que cobre menos. */
export const suggestItems = (enemies: string[]): Suggestion[] => {
  const byItem = new Map<string, Suggestion['against']>();
  for (const hero of heroes.filter((h) => enemies.includes(h.hero))) {
    for (const entry of hero.groups.flatMap((g) => g.items)) {
      // Os universais aparecem à parte: valem contra todos.
      if (universalNames.has(entry.name)) continue;
      const list = byItem.get(entry.name) ?? [];
      list.push({ hero: hero.hero, note: entry.note, inferred: entry.inferred === true });
      byItem.set(entry.name, list);
    }
  }
  const confirmed = (s: Suggestion) => s.against.filter((a) => !a.inferred).length;
  return [...byItem]
    .map(([name, against]) => ({ name, against, phase: phaseOf(items[name].tier) }))
    .sort(
      (a, b) =>
        b.against.length - a.against.length ||
        confirmed(b) - confirmed(a) ||
        items[a.name].cost - items[b.name].cost ||
        a.name.localeCompare(b.name),
    );
};

/** Quantos inimigos pedem cada tipo de resposta. */
export const threats = (enemies: string[]): { category: CategoryId; heroes: string[] }[] => {
  const byCategory = new Map<CategoryId, string[]>();
  for (const hero of heroes.filter((h) => enemies.includes(h.hero))) {
    for (const { category } of hero.groups) {
      byCategory.set(category, [...(byCategory.get(category) ?? []), hero.hero]);
    }
  }
  return [...byCategory]
    .map(([category, list]) => ({ category, heroes: list }))
    .sort((a, b) => b.heroes.length - a.heroes.length);
};
