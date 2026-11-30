import { PHASES, type Phase } from '../data/phase';

export function PhaseBadge({ phase }: { phase: Phase }) {
  const { short, label, style } = PHASES[phase];
  return (
    <span title={label} className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style}`}>
      {short}
    </span>
  );
}

export function PhaseLegend() {
  return (
    <div className="mt-4 rounded-xl border border-line bg-panel px-4 py-3 text-sm">
      <p className="font-semibold">Quando comprar</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {(Object.keys(PHASES) as Phase[]).map((phase) => (
          <li key={phase} className="flex items-center gap-2">
            <PhaseBadge phase={phase} />
            <span className="text-muted">{PHASES[phase].hint}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">
        Estimativa pelo preço do item. Se o herói inimigo estiver forte, vale antecipar.
      </p>
    </div>
  );
}
