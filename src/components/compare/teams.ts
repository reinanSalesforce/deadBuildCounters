export interface Teams {
  mine: string[];
  theirs: string[];
}

export interface SlotRef {
  side: keyof Teams;
  index: number;
}

/** Cria equipes vazias; posição vazia é string vazia. */
export const emptyTeams = (size: number): Teams => ({ mine: Array(size).fill(''), theirs: Array(size).fill('') });

/** Próxima vaga vazia depois da atual (primeiro meu time, depois o inimigo), voltando ao começo. */
export const nextEmptySlot = (teams: Teams, current: SlotRef): SlotRef | null => {
  const slots: SlotRef[] = (['mine', 'theirs'] as const).flatMap((side) =>
    teams[side].map((_, index) => ({ side, index })),
  );
  const at = slots.findIndex((s) => s.side === current.side && s.index === current.index);
  const ordered = [...slots.slice(at + 1), ...slots.slice(0, at)];
  return ordered.find((s) => !teams[s.side][s.index]) ?? null;
};
