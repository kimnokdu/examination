import { htmlSub } from './sub';

/** 여러 보기 중 하나를 고르는 버튼 줄 */
export function Seg<T extends string | number | boolean>({ label, options, value, onChange }: {
  label: string; options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{htmlSub(o.label)}</button>
      ))}
    </div>
  );
}
