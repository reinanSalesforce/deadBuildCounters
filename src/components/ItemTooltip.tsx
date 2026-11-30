import { Fragment, type Ref } from 'react';
import type { Item, Section, Stat } from '../data';
import { PHASES, phaseOf } from '../data/phase';
import { RichText } from './RichText';

const SECTION_LABELS: Record<string, string> = { active: 'Ativo', passive: 'Passivo' };

export function ItemTooltip({ item, id, ref }: { item: Item; id: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} id={id} role="tooltip" className={`pointer-events-none invisible fixed top-0 left-0 z-50 max-h-[calc(100vh-20px)] w-[min(340px,calc(100vw-20px))] overflow-hidden rounded-lg bg-(--dark) text-[13px] text-cream shadow-2xl ring-1 shadow-black/70 ring-white/10 ${item.slot}`}>
      <div className="flex flex-col bg-(--head) px-4 py-3">
        <strong className="text-xl">{item.name}</strong>
        <small className="opacity-80">{item.namePt}</small>
        <span className="mt-1 font-bold text-mint">Almas: {item.cost.toLocaleString('pt-BR')}</span>
      </div>
      <div className="bg-black/30 px-4 py-1.5">
        Quando comprar: <b>{PHASES[phaseOf(item.tier)].label}</b>
      </div>
      {item.sections.map((section, index) => (
        // As seções são fixas por item, então o índice é um identificador estável.
        <Fragment key={`${section.type}-${index}`}>
          <TooltipSection section={section} />
        </Fragment>
      ))}
      {item.upgradesTo.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-black/30 px-4 py-2">
          <small className="w-full opacity-70">MELHORA PARA:</small>
          {item.upgradesTo.map((up) => (
            <span key={up.name} className="flex items-center gap-1.5 font-bold">
              <img src={up.icon} alt="" className="size-7" />
              {up.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function TooltipSection({ section }: { section: Section }) {
  if (section.type === 'innate') {
    return (
      <ul className="bg-white/5 px-4 py-2">
        {[...section.main, ...section.rest].map((s) => (
          <li key={s.key}>
            <b>{s.value}</b> {s.label}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      <div className="flex justify-between bg-black/45 px-4 py-1.5">
        <b>{SECTION_LABELS[section.type] ?? 'Efeito'}</b>
        {section.cooldown !== null && <span>Recarga: {section.cooldown}s</span>}
      </div>
      <div className="px-4 pt-2 pb-3">
        {section.text && <RichText text={section.text} />}
        <StatList stats={section.main} large />
        <StatList stats={section.rest} />
      </div>
    </>
  );
}

function StatList({ stats, large = false }: { stats: Stat[]; large?: boolean }) {
  if (stats.length === 0) return null;
  return (
    <ul className="mt-1 flex flex-wrap gap-1">
      {stats.map((s) => (
        <li key={s.key} className="flex min-w-24 flex-1 flex-col items-center rounded-md bg-white/10 p-1.5 text-center">
          <b className={large ? 'text-lg' : undefined}>{s.value}</b> <span>{s.label}</span>
          {s.conditional && <em className="text-[11px] opacity-55">Condicional</em>}
        </li>
      ))}
    </ul>
  );
}
