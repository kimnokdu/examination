export default function Stars({ n }: { n: 1 | 2 | 3 }) {
  return <span className="stars" aria-label={`출제빈도 ${n}/3`}>{'★'.repeat(n)}{'☆'.repeat(3 - n)}</span>;
}
