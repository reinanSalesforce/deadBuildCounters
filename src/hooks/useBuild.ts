import { useEffect, useState } from 'react';
import { parseBuild, type Build } from '../data/build';

const KEY = 'deadlock-build';

const load = () => {
  try {
    return parseBuild(localStorage.getItem(KEY));
  } catch {
    // Armazenamento bloqueado pelo navegador: começa vazio.
    return parseBuild(null);
  }
};

/** A build fica salva neste navegador. */
export function useBuild() {
  const [build, setBuild] = useState<Build>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(build));
    } catch {
      // Sem armazenamento a build vale só enquanto a página estiver aberta.
    }
  }, [build]);

  return [build, setBuild] as const;
}
