import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { Clock, onFrame, prefersStill, wake } from './clock';

/** 그림 하나의 시계. host 가 화면에 보일 때만 간다. '동작 줄이기'를 켠 기기에서는 멈춘 채로 시작한다. */
export function useClock(period: number, host: RefObject<HTMLElement | null>, autoplay = true): Clock {
  const [clock] = useState(() => new Clock(period));
  const started = useRef(false);
  useEffect(() => {
    const el = host.current;
    const off = onFrame((dt) => { clock.tick(dt); return clock.playing && clock.visible; });
    if (!el || typeof IntersectionObserver === 'undefined') return off;
    clock.visible = false;
    const io = new IntersectionObserver(([e]) => {
      clock.visible = e.isIntersecting;
      if (e.isIntersecting && !started.current) { started.current = true; if (autoplay && !prefersStill()) clock.play(); }
      wake();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); off(); };
  }, [clock, host, autoplay]);
  return clock;
}
export const useTime = (clock: Clock) => useSyncExternalStore(clock.subscribe, clock.now);
export const usePlaying = (clock: Clock) => useSyncExternalStore(clock.subscribe, clock.isPlaying);
export const useSpeed = (clock: Clock) => useSyncExternalStore(clock.subscribe, clock.getSpeed);
