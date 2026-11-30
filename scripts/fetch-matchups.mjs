// Taxa de vitória por confronto (partidas dos últimos 30 dias) -> src/data/matchups.json
import { readFileSync, writeFileSync } from 'node:fs';

const API = 'https://api.deadlock-api.com/v1';
const get = async (path) => {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error(`${res.status} em ${path}`);
  return res.json();
};

const counters = JSON.parse(readFileSync(new URL('../src/data/counters.json', import.meta.url), 'utf8'));
const wanted = new Set(counters.heroes.map((h) => h.hero));
const heroes = await get('/assets/heroes?language=english');
const names = new Map(heroes.filter((h) => wanted.has(h.name) && h.player_selectable && !h.disabled).map((h) => [h.id, h.name]));

// { Herói: { Inimigo: [% de vitória do Herói, partidas] } }
const table = async (sameLane) => {
  const rows = await get(`/analytics/hero-counter-stats?same_lane_filter=${sameLane}`);
  const result = {};
  for (const row of rows) {
    const hero = names.get(row.hero_id);
    const enemy = names.get(row.enemy_hero_id);
    if (!hero || !enemy || !row.matches_played) continue;
    (result[hero] ??= {})[enemy] = [Math.round((row.wins / row.matches_played) * 1000) / 10, row.matches_played];
  }
  return result;
};

const [lane, match] = await Promise.all([table(true), table(false)]);
writeFileSync(
  new URL('../src/data/matchups.json', import.meta.url),
  JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), lane, match }),
);
console.log(`${Object.keys(lane).length} heróis na line, ${Object.keys(match).length} na partida`);
