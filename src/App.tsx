import { lazy, Suspense, useCallback, useState, type ChangeEvent } from 'react';
import { emptyTeams } from './components/compare/teams';
import { Essentials } from './components/Essentials';
import { HeroGrid } from './components/HeroGrid';
import { HeroSection } from './components/HeroSection';
import { fetchedAt, heroes, videoUrl } from './data';
import { useHashHero } from './hooks/useHashHero';

// Abas com dados próprios: o código só é baixado quando são abertas.
const BuildPlanner = lazy(() => import('./components/builder/BuildPlanner').then((m) => ({ default: m.BuildPlanner })));
const LaneCompare = lazy(() => import('./components/compare/LaneCompare').then((m) => ({ default: m.LaneCompare })));
const TeamCompare = lazy(() => import('./components/compare/TeamCompare').then((m) => ({ default: m.TeamCompare })));

const BUILD_SITES = [
  { label: 'Buildlocker', url: 'https://buildlocker.gg/builds/build-library' },
  { label: 'Deadlock Labs', url: 'https://deadlocklabs.gg/builds/' },
  { label: 'EDL.GG (competitivo)', url: 'https://edl.gg/' },
  { label: 'Heróis no EDL.GG', url: 'https://edl.gg/heroes' },
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

// O endereço escolhe a aba: #universais, #line, #time, #build ou os heróis (com o herói, se houver).
const TABS = [
  { hash: null, label: 'Heróis' },
  { hash: 'universais', label: 'Itens universais' },
  { hash: 'line', label: 'Comparar line' },
  { hash: 'time', label: 'Comparar time' },
  { hash: 'build', label: 'Montar build' },
];

const NAV_BUTTON = 'rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:border-mint hover:text-mint';

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

export function App() {
  const [query, setQuery] = useState('');
  const [selectedName, select] = useHashHero();
  // As escolhas ficam aqui para não se perderem ao trocar de tela.
  const [lane, setLane] = useState(() => emptyTeams(2));
  const [team, setTeam] = useState(() => emptyTeams(6));
  const tab = TABS.find((t) => t.hash !== null && t.hash === selectedName)?.hash ?? null;

  const openTab = (hash: string | null) => {
    select(hash);
    window.scrollTo?.(0, 0);
  };

  // Ao digitar, volta para a grade para o resultado ficar visível.
  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (tab !== null || (document.getElementById('herois')?.getBoundingClientRect().top ?? 0) < 0) {
      if (tab !== null) select(null);
      setTimeout(() => scrollTo('herois'));
    }
  };

  const filtered = heroes.filter((h) => normalize(h.hero).includes(normalize(query)));
  const selected = heroes.find((h) => h.hero === selectedName);
  const close = useCallback(() => select(null), [select]);
  return (
    <>
      <header className="top-0 z-40 sm:sticky border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <h1 className="mr-auto font-display text-2xl font-bold tracking-widest uppercase">
            Deadlock <span className="text-mint">Counters</span>
          </h1>
          <nav aria-label="Seções" className="flex flex-wrap gap-2">
            {TABS.map(({ hash, label }) => (
              <button
                key={label}
                type="button"
                aria-current={tab === hash ? 'page' : undefined}
                onClick={() => openTab(hash)}
                className={`${NAV_BUTTON} aria-[current=page]:border-mint aria-[current=page]:bg-mint aria-[current=page]:text-ink`}
              >
                {label}
              </button>
            ))}
          </nav>
          <input
            type="search"
            value={query}
            onChange={handleSearch}
            placeholder="Buscar herói…"
            aria-label="Buscar herói"
            className="w-full rounded-lg border border-line bg-raised px-3 py-2 text-sm placeholder:text-muted sm:w-56"
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-12">
        {tab === 'universais' && <Essentials onSelect={select} />}
        <Suspense fallback={<p className="py-10 text-center text-muted">Carregando…</p>}>
          {tab === 'line' && <LaneCompare teams={lane} onChange={setLane} />}
          {tab === 'time' && <TeamCompare teams={team} onChange={setTeam} />}
          {tab === 'build' && <BuildPlanner />}
        </Suspense>
        {tab === null && (
          <>
            <div id="herois" className="scroll-mt-3 sm:scroll-mt-24">
              <p className="mb-4 text-center text-muted">Clique no herói inimigo para ver quais itens comprar contra ele.</p>
              <HeroGrid heroes={filtered} selected={selectedName} onSelect={select} />
            </div>

            {selected ? (
              <HeroSection key={selected.hero} hero={selected} onClose={close} />
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-line py-6 text-center text-muted">
                Nenhum herói selecionado.
              </p>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-line bg-panel px-4 py-8 text-center text-sm text-muted">
        <p>
          Counters baseados no{' '}
          <a href={videoUrl} target="_blank" rel="noreferrer" className="text-mint underline">
            vídeo do Jito
          </a>
          . O jogo muda a cada patch: confira também as builds atuais.
        </p>
        <nav aria-label="Sites de builds" className="mt-4 flex flex-wrap justify-center gap-2">
          {BUILD_SITES.map((site) => (
            <a key={site.url} href={site.url} target="_blank" rel="noreferrer" className={NAV_BUTTON}>
              {site.label}
            </a>
          ))}
        </nav>
        <p className="mt-4 text-xs">
          Dados e imagens dos itens: deadlock-api.com (atualizados em {fetchedAt}). Projeto de fã, sem vínculo com a Valve.
        </p>
      </footer>
    </>
  );
}
