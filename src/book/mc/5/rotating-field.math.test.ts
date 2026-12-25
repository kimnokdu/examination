import { describe, expect, it } from 'vitest';
import { airGap, barCurrent, barForce, MARK, motionNote, phaseCurrents, resultant, rotorAngle, SM, syncSpeed, torqueRatio, withPhases, withPoles, type Turning } from './rotating-field.math';

const TAU = Math.PI * 2;
const around = Array.from({ length: 12 }, (_, i) => (i * TAU) / 12);
const turning = (o: Partial<Turning> = {}): Turning => ({ poles: 2, seq: 1, slip: 0.05, ...o });

describe('회전자계', () => {
  it('세 상을 더하면 크기는 늘 1.5배이고 전류의 위상만큼 돈다', () => {
    for (const seq of [1, -1] as const) for (const wt of around) {
      const r = resultant(wt, seq);
      expect(r.x).toBeCloseTo(1.5 * Math.cos(seq * wt));
      expect(r.y).toBeCloseTo(1.5 * Math.sin(seq * wt));
    }
  });
  it('공극의 자속밀도 봉우리는 합이 도는 쪽으로 돈다', () => {
    for (const seq of [1, -1] as const) expect(airGap(seq * 1, 1, turning({ seq }))).toBeCloseTo(1);
  });
  it('전류 한 주기에 봉우리는 자극 한 쌍만큼 간다', () => {
    for (const poles of [2, 4, 6]) expect(airGap(TAU / (poles / 2), TAU, turning({ poles }))).toBeCloseTo(1);
    expect(syncSpeed(60, 4)).toBe(1800);
  });
});

describe('회전자', () => {
  it('한 주기마다 슬립만큼 뒤처진다', () => {
    expect(rotorAngle(TAU, turning({ slip: 0.05 }))).toBeCloseTo(0.95 * TAU);
    expect(rotorAngle(TAU, turning({ slip: 0.05, poles: 4, seq: -1 }))).toBeCloseTo((-0.95 * TAU) / 2);
  });
  it('막대에 앉아서 보면 전류의 주파수는 슬립 배다', () => {
    const p = turning({ slip: 0.25, poles: 4 });
    const seen = (wt: number) => barCurrent(0.3 + rotorAngle(wt, p), wt, p);
    for (const wt of around) {
      expect(seen(wt + TAU / 0.25)).toBeCloseTo(seen(wt));
      expect(seen(wt + TAU / 0.25 / 2)).toBeCloseTo(-seen(wt));
    }
  });
  it('막대마다 전류에 자속밀도를 곱해 더하면 토크 곡선이 된다', () => {
    const torque = (slip: number, seq: 1 | -1) => around.reduce((sum, th) => sum + barCurrent(th, 0.7, turning({ slip, seq })) * airGap(th, 0.7, turning({ slip, seq })), 0) / around.length;
    for (const slip of [0.02, 0.1, SM, 0.5, 1]) {
      expect(4 * torque(slip, 1)).toBeCloseTo(torqueRatio(slip));
      expect(4 * torque(slip, -1)).toBeCloseTo(-torqueRatio(slip)); // 상회전을 바꾸면 거꾸로
    }
    expect(torqueRatio(SM)).toBeCloseTo(1);
    expect(torqueRatio(0)).toBe(0);
  });
});

describe('직접 바꿔 보기', () => {
  const now = { on: { a: true, b: false, c: false }, poles: 2 as const, show: { each: true, sum: false, flux: false, poles: false } };
  it('4극과 6극은 세 상을 모두 켜고 자속과 자극을 보인다', () => {
    for (const poles of [4, 6] as const) expect(withPoles(poles)).toEqual({ poles, on: { a: true, b: true, c: true }, show: { each: false, sum: false, flux: true, poles: true } });
  });
  it('a만, a+b 는 2극의 상별 화살표로 돌아간다', () => {
    for (const v of ['a', 'ab'] as const) expect(withPhases(v, now)).toMatchObject({ poles: 2, show: { each: true, flux: false, poles: false } });
  });
  it('세 상을 모두 켰을 때만 1분의 바퀴 수를 말한다', () => {
    expect(motionNote(now, 60, 360)).toContain('돌지 않고');
    expect(motionNote(now, 60, 360)).not.toContain('바퀴');
    expect(motionNote({ ...now, on: { a: true, b: true, c: false } }, 60, 360)).not.toContain('바퀴');
    expect(motionNote({ on: { a: true, b: true, c: true }, poles: 2 }, 60, 360)).toContain('3,600바퀴');
  });
  it('a+b 의 합은 한 상 최댓값의 0.5배와 1.5배 사이다', () => {
    const len = Array.from({ length: 360 }, (_, i) => { const c = phaseCurrents((i * TAU) / 360); return Math.hypot(c.a + c.b * Math.cos(TAU / 3), c.b * Math.sin(TAU / 3)); });
    expect(Math.min(...len)).toBeCloseTo(0.5);
    expect(Math.max(...len)).toBeCloseTo(1.5);
  });
});

describe('막대의 힘', () => {
  it('표시의 가장자리에서 화살표가 가는 쪽으로 나가고, 더한 돌림힘은 상회전 쪽이다', () => {
    for (const seq of [1, -1] as const) for (const slip of [0.03, 0.2, 1]) {
      let torque = 0;
      for (const th of around) {
        const c = { x: 0.82 * Math.cos(th), y: 0.82 * Math.sin(th) };
        const f = barForce(c, th, 0.7, turning({ slip, seq }));
        const [dx, dy] = [f.from.x - c.x, f.from.y - c.y];
        if (Math.abs(f.len) > 1e-9) expect((dx * f.dir.x + dy * f.dir.y) * Math.sign(f.len)).toBeCloseTo(MARK);
        torque += (c.x * f.dir.y - c.y * f.dir.x) * f.len;
      }
      expect(Math.sign(torque)).toBe(seq);
    }
  });
});
