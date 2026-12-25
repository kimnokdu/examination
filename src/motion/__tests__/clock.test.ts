import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Clock, onFrame, wake } from '../clock';

/** 화면을 새로 그리는 때를 손으로 넘긴다 */
let frames: FrameRequestCallback[] = [];
let time = 1000;
const frame = (ms: number) => { time += ms; const now = frames; frames = []; for (const f of now) f(time); };

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
});
afterEach(() => { for (let i = 0; i < 40 && frames.length; i++) frame(16); });

describe('그림의 시계', () => {
  it('재생할 때만, 빠르기만큼 간다', () => {
    const c = new Clock(8);
    c.tick(1);
    expect(c.t).toBe(0);
    c.play();
    c.setSpeed(0.5);
    c.tick(1);
    expect(c.t).toBe(0.5);
    c.visible = false;
    c.tick(1);
    expect(c.t).toBe(0.5);
  });
  it('시간 막대는 지금 바퀴 안에서 옮긴다', () => {
    const c = new Clock(4);
    c.t = 9;
    expect(c.phase).toBe(0.25);
    c.seek(0.5);
    expect(c.t).toBe(10);
  });
  it('할 일이 없으면 화면 그리기를 멈추고, 깨우면 다시 돈다', () => {
    let busy = true;
    let got = 0;
    const off = onFrame((dt) => { got += dt; return busy; });
    frame(16); frame(20);
    expect(got).toBeCloseTo(0.02); // 첫 장은 흐른 시간을 모른다
    busy = false;
    for (let i = 0; i < 40; i++) frame(16);
    expect(frames).toHaveLength(0);
    wake();
    expect(frames).toHaveLength(1);
    off();
  });
  it('일 하나가 던져도 그 일만 빠지고 나머지는 계속 돈다', () => {
    const noted = vi.spyOn(console, 'error').mockImplementation(() => {});
    let ran = 0;
    const bad = vi.fn(() => { throw new Error('그리지 못했다'); });
    const offs = [onFrame(bad), onFrame(() => { ran++; return true; })];
    frame(16); frame(16); frame(16);
    expect(bad).toHaveBeenCalledTimes(1);
    expect(noted).toHaveBeenCalledTimes(1);
    expect(ran).toBe(3);
    offs.forEach((off) => off());
    noted.mockRestore();
  });
  it('오래 멈췄다 돌아와도 한 번에 0.1초까지만 간다', () => {
    let got = 0;
    const off = onFrame((dt) => { got += dt; return true; });
    frame(16); frame(60_000);
    expect(got).toBeCloseTo(0.1);
    off();
  });
});
