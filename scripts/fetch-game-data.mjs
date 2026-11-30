// Busca nomes, imagens (links) e descrições oficiais (inglês e pt-BR) e gera src/data/game.json.
// Rode `npm run data` depois de um patch do jogo.
import { readFileSync, writeFileSync } from 'node:fs';

const API = 'https://api.deadlock-api.com/v1/assets';
const get = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error(`${res.status} em ${path}`);
  return res.json();
};

const counters = JSON.parse(readFileSync(new URL('../src/data/counters.json', import.meta.url), 'utf8'));
const [heroes, en, pt] = await Promise.all([
  get('/heroes?language=english'),
  get('/items/by-type/upgrade?language=english'),
  get('/items/by-type/upgrade?language=brazilian'),
]);

const shop = en.filter((i) => i.shopable && !i.disabled);
const ptById = new Map(pt.map((i) => [i.id, i]));
const byName = new Map(shop.map((i) => [i.name, i]));
const icon = (i) => i.shop_image_webp ?? i.image_webp ?? i.shop_image ?? i.image;

// Mantém só o texto e marca os destaques com {{h:...}} / {{d:...}}.
const clean = (html = '') =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    // Só <br> é quebra de linha de verdade; as demais sobram dos ícones.
    .replace(/\s+/g, ' ')
    .replace(/<span class="highlight">([\s\S]*?)<\/span>/g, '{{h:$1}}')
    .replace(/<span class="diminish">([\s\S]*?)<\/span>/g, '{{d:$1}}')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]*\n\s*/g, '\n')
    .trim();

const stat = (item, key) => {
  const p = item.properties?.[key];
  if (!p?.label) return null;
  const value = String(p.value);
  if (value === '0' || value === String(p.disable_value)) return null;
  let postfix = p.postfix ?? '';
  if (/m$/.test(value) && postfix.trim().startsWith('m')) postfix = '';
  const negative = value.startsWith('-');
  let prefix = p.prefix ?? '';
  if (prefix === '{s:sign}') prefix = negative ? '' : '+';
  if (prefix === '-' && negative) prefix = '';
  return {
    key,
    label: p.label,
    value: `${prefix}${value}${postfix}`,
    conditional: (p.usage_flags ?? []).includes('ConditionallyApplied'),
  };
};

const toItem = (base) => {
  const loc = ptById.get(base.id);
  const cooldown = Number(loc.properties?.AbilityCooldown?.value);
  const sections = (loc.tooltip_sections ?? []).map((s) => {
    const attrs = s.section_attributes ?? [];
    const collect = (field) => [...new Set(attrs.flatMap((a) => a[field] ?? []))];
    const main = [...new Set([...collect('important_properties'), ...collect('elevated_properties')])];
    const rest = collect('properties').filter((k) => !main.includes(k) && k !== 'AbilityCooldown');
    return {
      type: s.section_type,
      text: attrs.map((a) => clean(a.loc_string)).filter(Boolean).join('\n'),
      main: main.map((k) => stat(loc, k)).filter(Boolean),
      rest: rest.map((k) => stat(loc, k)).filter(Boolean),
      cooldown: s.section_type !== 'innate' && cooldown > 0 ? cooldown : null,
    };
  });
  return {
    name: base.name,
    namePt: loc.name,
    slot: base.item_slot_type,
    tier: base.item_tier,
    cost: base.cost,
    icon: icon(base),
    sections,
    components: shop.filter((i) => (base.component_items ?? []).includes(i.class_name)).map((i) => i.name),
    upgradesTo: shop
      .filter((i) => (i.component_items ?? []).includes(base.class_name))
      .map((i) => ({ name: i.name, icon: icon(i) })),
  };
};

const wanted = new Set([
  ...counters.universal.map((i) => i.name),
  ...counters.heroes.flatMap((h) => h.groups.flatMap((g) => g.items.map((i) => i.name))),
]);
// Todos os itens compráveis, para o montador de build. O nível V é exclusivo do modo Street Brawl.
const buyable = shop.filter((i) => i.item_tier <= 4).map((i) => i.name);
const items = {};
for (const name of [...new Set([...wanted, ...buyable])].sort()) {
  const base = byName.get(name);
  if (!base) throw new Error(`Item não encontrado na loja: ${name}`);
  items[name] = toItem(base);
}

const heroImages = {};
for (const { hero } of counters.heroes) {
  const h = heroes.find((x) => x.name === hero && x.player_selectable && !x.disabled);
  if (!h) throw new Error(`Herói não encontrado: ${hero}`);
  heroImages[hero] = h.images.icon_hero_card_webp ?? h.images.icon_image_small_webp;
}

writeFileSync(
  new URL('../src/data/game.json', import.meta.url),
  JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), heroImages, items }, null, 1),
);
console.log(`${Object.keys(heroImages).length} heróis, ${Object.keys(items).length} itens`);
