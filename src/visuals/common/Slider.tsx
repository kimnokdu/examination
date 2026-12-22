import { htmlSub } from './sub';

export function Slider({ label, min, max, step, value, onChange, format = (v) => String(v) }: {
  label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  return (
    <label className="viz-slider">
      <span>{htmlSub(label)}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{format(value)}</output>
    </label>
  );
}
