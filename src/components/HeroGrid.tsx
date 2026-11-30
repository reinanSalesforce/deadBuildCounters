import { memo } from 'react';
import { heroImages, type Hero } from '../data';

interface Props {
  heroes: Hero[];
  selected: string | null;
  onSelect: (name: string) => void;
}

export const HeroGrid = memo(function HeroGrid({ heroes, selected, onSelect }: Props) {
  if (heroes.length === 0) return <p className="py-10 text-center text-muted">Nenhum herói encontrado.</p>;
  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-11">
      {heroes.map(({ hero }) => (
        <li key={hero}>
          <HeroButton name={hero} active={hero === selected} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
});

const HeroButton = memo(function HeroButton({
  name,
  active,
  onSelect,
}: {
  name: string;
  active: boolean;
  onSelect: (name: string) => void;
}) {
  const handleClick = () => onSelect(name);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={handleClick}
      className="group relative block w-full overflow-hidden rounded-lg border-2 border-line bg-raised transition hover:-translate-y-1 hover:border-mint/70 hover:shadow-lg hover:shadow-mint/10 aria-pressed:border-mint aria-pressed:shadow-lg aria-pressed:shadow-mint/30"
    >
      <img
        src={heroImages[name]}
        alt=""
        loading="lazy"
        className="aspect-3/4 w-full object-cover transition group-hover:scale-105"
      />
      <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/80 to-transparent px-1 pt-5 pb-1 text-xs leading-tight font-semibold">
        {name}
      </span>
    </button>
  );
});
