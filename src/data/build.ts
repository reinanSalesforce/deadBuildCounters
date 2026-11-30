import { items, type Item, type Slot } from '.';

export interface Build {
  name: string;
  /** Itens na ordem de compra. */
  items: string[];
}

export const emptyBuild: Build = { name: '', items: [] };

export const SLOT_LABELS: Record<Slot, string> = { weapon: 'Arma', spirit: 'Espírito', vitality: 'Vitalidade' };

/** O nível V só existe no modo Street Brawl e não é comprado com almas. */
export const shopItems: Item[] = Object.values(items)
  .filter((item) => item.tier <= 4)
  .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));

const inShop = new Set(shopItems.map((item) => item.name));
export const isShopItem = (name: string) => inShop.has(name);

export const removeItem = (build: Build, name: string): Build => ({
  ...build,
  items: build.items.filter((n) => n !== name),
});

/**
 * Coloca o item antes de `before` (ou no fim).
 * Se ele já estiver na build, é movido: cada item aparece uma vez.
 */
export const placeItem = (build: Build, name: string, before?: string): Build => {
  if (!isShopItem(name) || name === before) return build;
  const list = removeItem(build, name).items;
  const at = before ? list.indexOf(before) : -1;
  list.splice(at < 0 ? list.length : at, 0, name);
  return { ...build, items: list };
};

/** Move o item uma posição na ordem de compra. */
export const shiftItem = (build: Build, name: string, step: -1 | 1): Build => {
  const index = build.items.indexOf(name);
  const target = index + step;
  if (index < 0 || target < 0 || target >= build.items.length) return build;
  const list = [...build.items];
  [list[index], list[target]] = [list[target], list[index]];
  return { ...build, items: list };
};

const componentsOf = (name: string): string[] =>
  (items[name]?.components ?? []).flatMap((c) => [c, ...componentsOf(c)]);

/** Itens da build que viram parte de uma melhoria também presente nela: { componente: melhoria }. */
export const consumedBy = (names: string[]): Map<string, string> => {
  const result = new Map<string, string>();
  for (const name of names) {
    for (const component of componentsOf(name)) {
      if (names.includes(component)) result.set(component, name);
    }
  }
  return result;
};

export interface Summary {
  souls: number;
  /** Itens que ocupam espaço no fim (componentes consumidos não contam). */
  owned: number;
  active: number;
  perSlot: Record<Slot, number>;
}

export const summarize = (build: Build): Summary => {
  const owned = new Set<string>();
  let souls = 0;
  for (const name of build.items) {
    // A melhoria desconta o componente que você já tem e o substitui.
    let price = items[name].cost;
    for (const component of items[name].components) {
      const held = [component, ...componentsOf(component)].find((c) => owned.has(c));
      if (held) {
        price -= items[held].cost;
        owned.delete(held);
      }
    }
    souls += price;
    owned.add(name);
  }
  const list = [...owned].map((name) => items[name]);
  const countSlot = (slot: Slot) => list.filter((i) => i.slot === slot).length;
  return {
    souls,
    owned: list.length,
    active: list.filter((i) => i.sections.some((s) => s.type === 'active')).length,
    perSlot: { weapon: countSlot('weapon'), spirit: countSlot('spirit'), vitality: countSlot('vitality') },
  };
};

/** Lê uma build salva, ignorando dados inválidos ou itens que saíram do jogo. */
export const parseBuild = (raw: string | null): Build => {
  try {
    const data = JSON.parse(raw ?? '') as {
      name?: unknown;
      items?: unknown;
      // Formato anterior, dividido em início, meio e fim de jogo.
      sections?: { early?: unknown; mid?: unknown; late?: unknown };
    };
    const saved = [data.items, data.sections?.early, data.sections?.mid, data.sections?.late].flatMap((list) =>
      Array.isArray(list) ? (list as unknown[]) : [],
    );
    return {
      name: typeof data.name === 'string' ? data.name : '',
      items: [...new Set(saved)].filter((n): n is string => typeof n === 'string' && isShopItem(n)),
    };
  } catch {
    return emptyBuild;
  }
};
