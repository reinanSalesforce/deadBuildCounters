// Momento de compra estimado pelo nível (preço) do item na loja.
export const PHASES = {
  early: { short: 'Início', label: 'Início de jogo', hint: 'fase de rota, níveis I e II', style: 'bg-emerald-300 text-emerald-950' },
  mid: { short: 'Meio', label: 'Meio de jogo', hint: 'lutas em grupo, nível III', style: 'bg-amber-300 text-amber-950' },
  late: { short: 'Fim', label: 'Fim de jogo', hint: 'decisão da partida, níveis IV e V', style: 'bg-rose-300 text-rose-950' },
} as const;

export type Phase = keyof typeof PHASES;

export const phaseOf = (tier: number): Phase => (tier <= 2 ? 'early' : tier === 3 ? 'mid' : 'late');
