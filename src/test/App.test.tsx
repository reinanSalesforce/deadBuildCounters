// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { emptyTeams, nextEmptySlot } from '../components/compare/teams';
import { heroes, heroImages, items, universal } from '../data';
import { phaseOf } from '../data/phase';
import { consumedBy, emptyBuild, parseBuild, placeItem, shiftItem, shopItems, summarize } from '../data/build';
import { matchup, suggestItems, verdict } from '../data/compare';
import { essentialGroups } from '../data/essentials';

// O jsdom não implementa rolagem.
window.scrollTo = () => {};
// Nem o <dialog> modal.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

afterEach(() => {
  cleanup();
  window.location.hash = '';
  localStorage.clear();
});

describe('dados', () => {
  it('cobre os 44 heróis e todos os itens existem', () => {
    expect(new Set(heroes.map((h) => h.hero)).size).toBe(44);
    for (const hero of heroes) {
      expect(heroImages[hero.hero], hero.hero).toBeTruthy();
      expect(new Set(hero.groups.map((g) => g.category)).size, hero.hero).toBe(hero.groups.length);
      for (const group of hero.groups) {
        expect(new Set(group.items.map((i) => i.name)).size, hero.hero).toBe(group.items.length);
        for (const entry of group.items) {
          expect(items[entry.name], entry.name).toBeDefined();
          expect(entry.note, `${hero.hero}: ${entry.name}`).toBeTruthy();
        }
      }
    }
    for (const entry of universal) expect(items[entry.name]).toBeDefined();
  });
});

describe('momento de compra', () => {
  it('segue o nível do item', () => {
    expect([1, 2, 3, 4, 5].map(phaseOf)).toEqual(['early', 'early', 'mid', 'late', 'late']);
  });
});

describe('comparativo', () => {
  it('tem confronto de line e de partida para todos os pares', () => {
    for (const { hero } of heroes) {
      for (const { hero: enemy } of heroes) {
        if (hero === enemy) continue;
        expect(matchup('lane', hero, enemy), `line ${hero} x ${enemy}`).not.toBeNull();
        expect(matchup('match', hero, enemy), `partida ${hero} x ${enemy}`).not.toBeNull();
      }
    }
  });

  it('põe primeiro o item que cobre mais inimigos e deixa os universais de fora', () => {
    const list = suggestItems(['Abrams', 'Billy']);
    expect(list[0].against).toHaveLength(2);
    expect(list.map((s) => s.name)).not.toContain('Unstoppable');
    expect([55, 50, 45].map(verdict)).toEqual(['good', 'even', 'bad']);
  });
});

describe('pop-up de heróis', () => {
  it('avança pelas vagas vazias e para quando o time completa', () => {
    const teams = emptyTeams(2);
    teams.mine = ['Haze', ''];
    expect(nextEmptySlot(teams, { side: 'mine', index: 0 })).toEqual({ side: 'mine', index: 1 });
    teams.mine = ['Haze', 'Ivy'];
    teams.theirs = ['', 'Seven'];
    expect(nextEmptySlot(teams, { side: 'theirs', index: 1 })).toEqual({ side: 'theirs', index: 0 });
    teams.theirs = ['Abrams', 'Seven'];
    expect(nextEmptySlot(teams, { side: 'theirs', index: 0 })).toBeNull();
  });
});

describe('montador de build', () => {
  it('tem todos os itens compráveis, sem o nível exclusivo do Street Brawl', () => {
    expect(shopItems.length).toBeGreaterThan(150);
    expect(Math.max(...shopItems.map((i) => i.tier))).toBe(4);
  });

  it('não soma duas vezes o componente de uma melhoria', () => {
    const build = placeItem(placeItem(emptyBuild, 'Slowing Hex'), 'Vortex Web');
    expect(consumedBy(build.items).get('Slowing Hex')).toBe('Vortex Web');
    const { souls, owned } = summarize(build);
    expect({ souls, owned }).toEqual({ souls: items['Vortex Web'].cost, owned: 1 });
  });

  it('coloca, reordena e lê builds salvas, inclusive no formato antigo', () => {
    const build = placeItem(placeItem(emptyBuild, 'Healbane'), 'Metal Skin');
    expect(placeItem(build, 'Metal Skin', 'Healbane').items).toEqual(['Metal Skin', 'Healbane']);
    expect(shiftItem(build, 'Healbane', 1).items).toEqual(['Metal Skin', 'Healbane']);
    expect(shiftItem(build, 'Healbane', -1)).toBe(build);
    expect(placeItem(build, 'texto qualquer')).toBe(build);
    expect(parseBuild('isso não é json')).toEqual(emptyBuild);
    expect(parseBuild('{"items":["Healbane","Item Removido","Healbane"]}').items).toEqual(['Healbane']);
    expect(parseBuild('{"sections":{"early":["Healbane"],"late":["Metal Skin"]}}').items).toEqual(['Healbane', 'Metal Skin']);
  });
});

describe('itens universais', () => {
  it('são exatamente os que aparecem contra 8 heróis ou mais', () => {
    const count = new Map<string, number>();
    for (const hero of heroes) {
      for (const name of new Set(hero.groups.flatMap((g) => g.items.map((i) => i.name)))) {
        count.set(name, (count.get(name) ?? 0) + 1);
      }
    }
    const expected = [...count].filter(([, n]) => n >= 8).map(([name]) => name);
    const listed = essentialGroups.flatMap((g) => g.items.map((i) => i.name));
    expect(listed.sort()).toEqual(expected.sort());
  });
});

describe('App', () => {
  it('abre a seção do herói clicado e mostra a legenda do item', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Apollo' }));

    expect(await screen.findByRole('heading', { name: 'Como counterar Apollo' })).toBeTruthy();
    const section = screen.getByRole('region', { name: 'Como counterar Apollo' });
    const card = within(section).getByRole('button', { name: /Slowing Hex/ });
    fireEvent.mouseEnter(card);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toContain('Desacelera o movimento');
    expect(tooltip.textContent).toContain('Vortex Web');
    expect(tooltip.textContent).toContain('Quando comprar: Início de jogo');

    fireEvent.mouseLeave(card);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('lista os universais e leva ao herói escolhido', async () => {
    render(<App />);
    expect(screen.queryByRole('region', { name: /Itens universais/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Itens universais' }));
    const section = await screen.findByRole('region', { name: /Itens universais/ });
    fireEvent.click(within(section).getAllByRole('button', { name: 'Counters de Yamato' })[0]);
    expect(await screen.findByRole('heading', { name: 'Como counterar Yamato' })).toBeTruthy();
  });

  it('compara a line e sugere itens de início', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Comparar line' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Você: escolher herói' }));
    const dialog = screen.getByRole('dialog');
    const title = () => within(dialog).getByRole('heading').textContent;
    const pick = (hero: string) => fireEvent.click(within(dialog).getByRole('button', { name: hero }));

    // Cada escolha avança para a próxima vaga vazia.
    pick('Haze');
    expect(title()).toBe('Escolha: Parceiro');
    expect(within(dialog).getByRole('button', { name: 'Haze' })).toHaveProperty('disabled', true);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Vaga Inimigo 1' }));
    pick('Abrams');
    expect(title()).toBe('Escolha: Inimigo 2');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Concluir' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Você: Haze' })).toBeTruthy();

    // Trocar um herói já escolhido fecha o pop-up em seguida.
    fireEvent.click(screen.getByRole('button', { name: 'Inimigo 1: Abrams' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Seven' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Inimigo 1: Seven' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Abrams' }));

    const section = screen.getByRole('region', { name: 'Comparar line' });
    expect(section.textContent).toContain('Haze x Abrams');
    expect(within(section).getByRole('button', { name: /Healbane/ })).toBeTruthy();
  });

  it('compara o time inteiro', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Comparar time' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Inimigo 1: escolher herói' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Seven' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Concluir' }));
    const section = screen.getByRole('region', { name: 'Comparar time' });
    expect(within(section).getByRole('button', { name: /Knockdown/ })).toBeTruthy();
  });

  it('monta uma build pelo + e por arrastar, e guarda no navegador', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Montar build' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Adicionar item' }));

    const shop = screen.getByRole('dialog');
    fireEvent.change(within(shop).getByRole('searchbox', { name: 'Buscar item' }), { target: { value: 'maldicao anticura' } });
    fireEvent.click(within(shop).getByRole('button', { name: /Healbane/, pressed: false }));

    // Arrasta um segundo item da loja para a build.
    fireEvent.change(within(shop).getByRole('searchbox', { name: 'Buscar item' }), { target: { value: 'metal skin' } });
    const data: Record<string, string> = {};
    const dataTransfer = {
      setData: (type: string, value: string) => (data[type] = value),
      getData: (type: string) => data[type],
    };
    fireEvent.dragStart(within(shop).getByRole('button', { name: /Metal Skin/ }), { dataTransfer });
    fireEvent.drop(within(shop).getByRole('region', { name: 'Sua build' }), { dataTransfer });
    fireEvent.click(within(shop).getByRole('button', { name: 'Concluir' }));

    const board = screen.getByRole('region', { name: 'Itens da build' });
    expect(within(board).getByRole('button', { name: 'Remover Healbane' })).toBeTruthy();
    expect(within(board).getByRole('button', { name: 'Remover Metal Skin' })).toBeTruthy();
    expect(localStorage.getItem('deadlock-build')).toContain('Metal Skin');

    fireEvent.click(within(board).getByRole('button', { name: 'Remover Healbane' }));
    expect(within(board).queryByRole('button', { name: 'Remover Healbane' })).toBeNull();
  });

  it('filtra os heróis pela busca', () => {
    render(<App />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'mo & kr' } });
    expect(screen.getByRole('button', { name: 'Mo & Krill' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Abrams' })).toBeNull();
  });
});
