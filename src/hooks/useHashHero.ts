import { useCallback, useSyncExternalStore } from 'react';

// O herói selecionado fica na URL (#Abrams): dá para favoritar e o "voltar" funciona.
const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const read = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)) || null;
  } catch {
    return null;
  }
};

export function useHashHero() {
  const hero = useSyncExternalStore(subscribe, read);
  const select = useCallback((name: string | null) => {
    window.location.hash = name ? encodeURIComponent(name) : '';
  }, []);
  return [hero, select] as const;
}
