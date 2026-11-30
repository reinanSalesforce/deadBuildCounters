import { useState, type DragEvent } from 'react';
import { isShopItem } from '../../data/build';

/** Propriedades para um elemento receber itens arrastados. */
export function useDropZone(onDrop: (name: string) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (e: DragEvent) => {
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setOver(false);
        // Ignora textos arrastados de fora do site.
        const name = e.dataTransfer.getData('text/plain');
        if (isShopItem(name)) onDrop(name);
      },
    },
  };
}
