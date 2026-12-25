/** 그림의 시계. 한 그림 안의 3D 와 파형이 같은 시계를 보므로 언제나 같은 순간을 그린다. */
export class Clock {
  /** 흐른 시간(초). 되감기지 않고 계속 커진다 */
  t = 0;
  playing = false;
  speed = 1;
  /** 화면 밖에 있으면 멈춰 배터리를 아낀다 */
  visible = true;
  private subs = new Set<() => void>();

  /** period: 시간 막대 한 바퀴(초) */
  constructor(readonly period: number) {}

  subscribe = (fn: () => void) => { this.subs.add(fn); return () => { this.subs.delete(fn); }; };
  now = () => this.t;
  isPlaying = () => this.playing;
  getSpeed = () => this.speed;

  /** 한 바퀴 안에서의 자리 0~1 */
  get phase() { return (this.t % this.period) / this.period; }
  /** 지금 바퀴를 그대로 두고 자리만 옮긴다 */
  seek(phase: number) { this.t = (Math.floor(this.t / this.period) + phase) * this.period; this.emit(); }
  play() { this.playing = true; this.emit(); wake(); }
  pause() { this.playing = false; this.emit(); }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  setSpeed(v: number) { this.speed = v; this.emit(); }
  tick(dt: number) { if (this.playing && this.visible) { this.t += dt * this.speed; this.emit(); } }
  private emit() { for (const fn of [...this.subs]) fn(); }
}

/** 화면이 바뀔 때마다 부를 일. false 를 돌려주면 이번에는 할 일이 없었다는 뜻이다 */
type Job = (dt: number) => boolean;
const jobs = new Set<Job>();
let raf = 0;
let last = 0;
let idle = 0;

function loop(now: number) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  let busy = false;
  for (const j of [...jobs]) {
    // 던진 일만 뺀다. 여기서 멈추면 앱의 모든 그림이 다시 깨어나지 못한다
    try { busy = j(dt) || busy; } catch (e) { jobs.delete(j); console.error(e); }
  }
  idle = busy ? 0 : idle + 1;
  if (jobs.size > 0 && idle < 30) raf = requestAnimationFrame(loop);
  else { raf = 0; last = 0; }
}
/** 할 일이 생기면 깨운다. 쉬는 동안에는 화면을 새로 그리지 않는다 */
export function wake() { idle = 0; if (!raf && jobs.size > 0) raf = requestAnimationFrame(loop); }
export function onFrame(job: Job) { jobs.add(job); wake(); return () => { jobs.delete(job); }; }

export const prefersStill = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
