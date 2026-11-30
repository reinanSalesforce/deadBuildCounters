// Converte os marcadores {{h:...}} e {{d:...}} em destaques, sem injetar HTML.
const TOKEN = /(\{\{[hd]:[\s\S]*?\}\})/;

export function RichText({ text }: { text: string }) {
  return (
    <p className="mb-2 leading-snug whitespace-pre-line [&_em]:text-[#b5a9b8]">
      {text.split(TOKEN).map((part, index) => {
        // A divisão de um texto fixo é estável: o índice serve como chave.
        if (!TOKEN.test(part)) return part;
        const Tag = part[2] === 'h' ? 'strong' : 'em';
        return <Tag key={index}>{part.slice(4, -2)}</Tag>;
      })}
    </p>
  );
}
