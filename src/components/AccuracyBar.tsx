export default function AccuracyBar({ label, rate, attempted, marks = [40, 60] }: {
  label: string; rate: number | null; attempted?: number; marks?: number[];
}) {
  const pct = rate === null ? null : Math.round(rate * 100);
  const tone = pct === null ? '' : pct < 40 ? 'bad' : pct < 60 ? 'warn' : 'ok';
  return (
    <div className="acc">
      <div className="acc-head">
        <span>{label}</span>
        <span className={`acc-val ${tone}`}>{pct === null ? '미응시' : `${pct}%`}{attempted ? <small className="muted"> · {attempted}문항</small> : null}</span>
      </div>
      <div className="acc-track" role="img" aria-label={`${label} 정답률 ${pct === null ? '미응시' : `${pct}%`}`}>
        {pct !== null && <div className={`acc-fill ${tone}`} style={{ width: `${pct}%` }} />}
        {marks.map((m) => <span key={m} className="acc-mark" style={{ left: `${m}%` }} title={`${m}점`} />)}
      </div>
    </div>
  );
}
