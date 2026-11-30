// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { emptyTeams, nextEmptySlot } from '../components/compare/teams';
import { heroes, heroImages, items, universal } from '../data';
import { phaseOf } from '../data/phase';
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

  it('filtra os heróis pela busca', () => {
    render(<App />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'mo & kr' } });
    expect(screen.getByRole('button', { name: 'Mo & Krill' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Abrams' })).toBeNull();
  });
});
