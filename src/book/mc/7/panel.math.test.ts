import { expect, it } from 'vitest';
import { EVENT, panel, STOP, TRIP_HEAT, type Trouble } from './panel.math';
import { loop, relay, settled, verdict, breakerTime, type Loop } from './setting.math';

const along = Array.from({ length: 501 }, (_, i) => i / 500);
it('고장마다 일하는 기기가 다르다', () => {
  const end = (t: Trouble) => panel(t, 1);
  expect([end('none').mccb, end('none').thr, end('none').mc]).toEqual([true, true, false]);
  expect(panel('none', STOP - 0.01).mc).toBe(true);
  for (const t of ['over', 'phase'] as Trouble[]) expect([end(t).mccb, end(t).thr, end(t).mc]).toEqual([true, false, false]);
  expect([end('short').mccb, end('short').thr, end('short').mc]).toEqual([false, true, false]);
  // 정전 뒤 전기가 돌아와도 저절로 켜지지 않는다
  expect([end('outage').supply, end('outage').mc, end('outage').thr]).toEqual([true, false, true]);
  const when = (t: Trouble) => along.find((q) => !panel(t, q).thr)!;
  expect(when('over')).toBeGreaterThan(EVENT + 0.1);
  expect(when('over')).toBeLessThan(0.85);
  expect(when('phase')).toBeLessThan(when('over'));
});
it('기동전류로는 열동계전기가 동작하지 않는다', () => {
  for (const q of along) if (q < STOP) expect(panel('none', q).heat).toBeLessThan(TRIP_HEAT);
  expect(Math.max(...along.map((q) => panel('none', q).i[0]))).toBeCloseTo(6, 0);
  expect(panel('none', 0.4).i[0]).toBe(1);
  for (const q of along) if (!panel('over', q).mc) expect(panel('over', q).i).toEqual([0, 0, 0]);
});
it('정정: 작으면 기동에서 떨어지고 크면 전동기를 지키지 못한다', () => {
  expect(verdict(1, 4)).toMatchObject({ rated: true, start: true, guard: true });
  expect(verdict(0.8, 4)).toMatchObject({ rated: false, start: false, guard: true });
  expect(verdict(1.3, 4)).toMatchObject({ start: true, guard: false });
  for (let s = 0.7; s < 1.5; s += 0.05) { const v = verdict(s, 8); expect(v.start && v.guard).toBe(false); }
  expect(breakerTime(30)).toBeLessThan(relay(30, 1));
});
it('되먹임: 비례는 오차를 1/(1+K)로 줄이고 적분은 없앤다', () => {
  for (const k of ['open', 'p', 'pi'] as Loop[]) for (const load of [0, 0.5, 1, 1.5]) expect(loop(k, load).w.at(-1)).toBeCloseTo(settled(k, load), 2);
  expect(1 - settled('p', 1)).toBeCloseTo((1 - settled('open', 1)) / 5);
});
