/** 양 끝에 이름이 붙은 조작 막대. 값은 0(왼쪽 끝)에서 1(오른쪽 끝) */
export function EndSlider({ label, from, to, value, onChange }: { label: string; from: string; to: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="end-slider">
      <span aria-hidden="true">{from}</span>
      <input type="range" min={0} max={1} step={0.01} value={value} aria-label={label} aria-valuetext={`${Math.round(value * 100)}%`} onChange={(e) => onChange(Number(e.target.value))} />
      <span aria-hidden="true">{to}</span>
    </div>
  );
}
