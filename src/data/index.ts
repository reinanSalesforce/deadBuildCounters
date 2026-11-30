import countersJson from './counters.json';
import gameJson from './game.json';

export type Slot = 'weapon' | 'vitality' | 'spirit';

export type CategoryId =
  | 'control'
  | 'antiheal'
  | 'spirit'
  | 'gun'
  | 'melee'
  | 'cleanse'
  | 'survive'
  | 'escape'
  | 'damage';

export interface Stat {
  key: string;
  label: string;
  value: string;
  conditional: boolean;
}

export interface Section {
  type: string;
  text: string;
  main: Stat[];
  rest: Stat[];
  cooldown: number | null;
}

export interface Item {
  name: string;
  namePt: string;
  slot: Slot;
  tier: number;
  cost: number;
  icon: string;
  sections: Section[];
  /** Itens que este consome ao ser comprado. */
  components: string[];
  upgradesTo: { name: string; icon: string }[];
}

export interface CounterItem {
  name: string;
  note: string;
  /** Deduzido: o vídeo não disse o nome do item. */
  inferred?: boolean;
}

export interface Hero {
  hero: string;
  seconds: number;
  summary: string;
  tips: string[];
  groups: { category: CategoryId; items: CounterItem[] }[];
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  control: 'Movimentação, Silêncio e Interrupção',
  antiheal: 'Anti-cura',
  spirit: 'Defesa Espiritual',
  gun: 'Contra Balas (defesa e desarme)',
  melee: 'Contra Soco',
  cleanse: 'Anular e Remover Habilidades',
  survive: 'Sobrevivência e Anticontrole',
  escape: 'Mobilidade para Fugir',
  damage: 'Dano contra o Herói',
};

export const videoUrl: string = countersJson.videoUrl;
export const universal = countersJson.universal as CounterItem[];
export const heroes = countersJson.heroes as Hero[];
export const heroImages = gameJson.heroImages as Record<string, string>;
export const items = gameJson.items as unknown as Record<string, Item>;
export const fetchedAt: string = gameJson.fetchedAt;
