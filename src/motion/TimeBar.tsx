import type { Clock } from './clock';
import { usePlaying, useSpeed, useTime } from './useClock';

const SPEEDS = [1, 0.5, 0.25];

/** 재생·멈춤, 시간 막대, 빠르기 */
export function TimeBar({ clock, format, label = '시간' }: { clock: Clock; format: (phase: number) => string; label?: string }) {
  useTime(clock);
  const playing = usePlaying(clock);
  const speed = useSpeed(clock);
  const phase = clock.phase;
  return (
    <div className="timebar">
      <button type="button" className="play" aria-label={playing ? '멈춤' : '재생'} onClick={() => clock.toggle()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}</svg>
      </button>
      <input
        type="range" min={0} max={1} step={0.002} value={phase} aria-label={label} aria-valuetext={format(phase)}
        onPointerDown={() => clock.pause()} onChange={(e) => clock.seek(Math.min(0.9999, Number(e.target.value)))}
      />
      <output>{format(phase)}</output>
      <button type="button" className="speed" aria-label={`빠르기 ${speed}배`} onClick={() => clock.setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}>{speed}×</button>
    </div>
  );
}
