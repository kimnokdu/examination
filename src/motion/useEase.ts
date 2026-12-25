import { useEffect, useRef, useState } from 'react';
import { onFrame, prefersStill, wake } from './clock';

/** 목표값이 바뀌면 그 값까지 부드럽게 옮겨 간다. 안내 단계를 넘길 때 그림이 한 모습에서 다음 모습으로 이어지게 한다 */
export function useEase(target: readonly number[], seconds = 0.6): readonly number[] {
  const [now, setNow] = useState(target);
  const from = useRef(target);
  const shown = useRef(target);
  shown.current = now;
  const key = target.join();
  useEffect(() => {
    if (prefersStill()) { setNow(target); return; }
    if (shown.current.join() === key) return;
    from.current = shown.current.length === target.length ? shown.current : target;
    let t = 0;
    const off = onFrame((dt) => {
      if (t >= seconds) return false;
      t = Math.min(seconds, t + dt);
      const k = t / seconds;
      const e = k * k * (3 - 2 * k);
      setNow(target.map((v, i) => from.current[i] + (v - from.current[i]) * e));
      return true;
    });
    wake();
    return off;
  }, [key, seconds]);
  return now;
}
