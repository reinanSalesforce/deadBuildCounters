import { useCallback, useEffect, useSyncExternalStore } from 'react';

// Um único identificador ativo: abrir uma legenda fecha a anterior.
let activeId: string | null = null;
const listeners = new Set<() => void>();

const setActive = (id: string | null) => {
  activeId = id;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function useTooltipOpen(id: string) {
  const open = useSyncExternalStore(subscribe, () => activeId === id);
  const show = useCallback(() => setActive(id), [id]);
  const hide = useCallback(() => {
    if (activeId === id) setActive(null);
  }, [id]);
  useEffect(() => hide, [hide]);
  return [open, show, hide] as const;
}
