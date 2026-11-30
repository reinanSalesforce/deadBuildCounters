import { useEffect, useRef } from 'react';
import { CATEGORY_LABELS, heroImages, universal, videoUrl, type CounterItem, type Hero } from '../data';
import { ItemCard } from './ItemCard';
import { Panel } from './Panel';
import { PhaseLegend } from './PhaseBadge';

const entries = (list: CounterItem[]) =>
  list.map((entry) => (
    <li key={entry.name}>
      <ItemCard entry={entry} />
    </li>
  ));

export function HeroSection({ hero, onClose }: { hero: Hero; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={ref} id="heroi" tabIndex={-1} aria-labelledby="hero-title" className="mt-8 scroll-mt-3 outline-none sm:scroll-mt-24">
      <header className="relative flex flex-col items-center gap-5 overflow-hidden rounded-2xl border border-line bg-linear-to-br from-raised to-panel p-5 text-center sm:flex-row sm:items-start sm:text-left">
        <img src={heroImages[hero.hero]} alt="" className="w-32 shrink-0 rounded-xl border-2 border-mint/60 shadow-xl" />
        <div className="flex-1">
          <h2 id="hero-title" className="font-display text-3xl font-bold tracking-wide sm:pr-24">
            Como counterar <span className="text-mint">{hero.hero}</span>
          </h2>
          <p className="mt-1 text-muted">{hero.summary}</p>
          <ul className="mt-4 space-y-2 text-left text-sm">
            {hero.tips.map((tip) => (
              <li key={tip} className="rounded-r-lg border-l-4 border-gold bg-ink/60 px-3 py-2">
                {tip}
              </li>
            ))}
          </ul>
          <a
            href={`${videoUrl}&t=${hero.seconds}s`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block rounded-lg bg-mint px-4 py-2 text-sm font-semibold text-ink hover:brightness-110"
          >
            ▶ Ver este trecho no vídeo
          </a>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 rounded-lg border border-line bg-ink/70 px-3 py-1 text-sm hover:border-mint"
        >
          Fechar
        </button>
      </header>

      <PhaseLegend />

      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        {hero.groups.map((group) => (
          <Panel key={group.category} tone={group.category} title={CATEGORY_LABELS[group.category]}>
            {entries(group.items)}
          </Panel>
        ))}
        <Panel tone="universal" title="Universais" description="Servem contra qualquer herói.">
          {entries(universal)}
        </Panel>
      </div>

      <p className="mt-3 text-sm text-muted">
        <span className="mr-1 inline-grid size-5 place-items-center rounded-full bg-gold text-xs font-extrabold text-ink">?</span>
        item deduzido: o vídeo mostra na tela ou fala de forma genérica, sem dizer o nome.
      </p>
    </section>
  );
}
