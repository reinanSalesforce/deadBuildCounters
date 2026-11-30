import { heroes, universal, type CategoryId } from '.';

export interface Essential {
  name: string;
  /** Para que serve o item. */
  kind: string;
  heroNames: string[];
  /** Em quantos desses heróis a indicação foi deduzida. */
  inferredCount: number;
}

const toEssential = (name: string, kind: string): Essential => {
  const matches = heroes.flatMap((h) => {
    const entry = h.groups.flatMap((g) => g.items).find((i) => i.name === name);
    return entry ? [{ hero: h.hero, inferred: entry.inferred === true }] : [];
  });
  return {
    name,
    kind,
    heroNames: matches.map((m) => m.hero),
    inferredCount: matches.filter((m) => m.inferred).length,
  };
};

// Itens que aparecem contra 8 heróis ou mais, agrupados pela função.
// O teste em App.test.tsx falha se a lista ficar desatualizada.
const GROUPS: { tone: CategoryId; title: string; description: string; items: [name: string, kind: string][] }[] = [
  {
    tone: 'control',
    title: 'Movimentação, silêncio e interrupção',
    description: 'Contra heróis que voam, dão avanço ou dependem de usar habilidades.',
    items: [
      ['Slowing Hex', 'Trava movimentação'],
      ['Knockdown', 'Atordoa e derruba'],
      ['Silence Wave', 'Silencia em área'],
    ],
  },
  {
    tone: 'gun',
    title: 'Counter balístico (contra balas)',
    description: 'Contra heróis que causam dano atirando.',
    items: [
      ['Disarming Hex', 'Desarma o atirador'],
      ['Metal Skin', 'Imunidade a balas'],
    ],
  },
  {
    tone: 'spirit',
    title: 'Defesa espiritual',
    description: 'Contra heróis de habilidades e dano espiritual.',
    items: [
      ['Spirit Resilience', 'Resistência espiritual'],
      ['Spirit Shielding', 'Barreira contra espírito'],
      ['Spellbreaker', 'Reduz dano em rajada'],
      ['Reactive Barrier', 'Barreira ao sofrer controle'],
    ],
  },
  {
    tone: 'cleanse',
    title: 'Anular e remover habilidades',
    description: 'Contra habilidades e efeitos negativos em você.',
    items: [
      ['Dispel Magic', 'Remove efeitos de você'],
      ['Counterspell', 'Apara habilidades'],
    ],
  },
  {
    tone: 'antiheal',
    title: 'Anti-cura',
    description: 'Contra heróis que se curam muito.',
    items: [
      ['Healbane', 'Anti-cura espiritual'],
      ['Toxic Bullets', 'Anti-cura por tiro'],
    ],
  },
];

export const essentialGroups = GROUPS.map((group) => ({
  ...group,
  items: group.items
    .map(([name, kind]) => toEssential(name, kind))
    .sort((a, b) => b.heroNames.length - a.heroNames.length),
}));

export const alwaysGood = universal;
