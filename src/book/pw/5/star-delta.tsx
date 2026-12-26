import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { starDelta, YD } from './motor.math';
import { Coil, Contact, Line } from './parts/relay';

const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const NAMES = ['U', 'V', 'W'];
/** 권선 셋의 [시작 x, y, 돌린 각]. 끝점은 시작에서 그 방향으로 LEN */
const LEN = 46;
const end = (x: number, y: number, deg: number) => [x + LEN * Math.cos((deg * Math.PI) / 180), y + LEN * Math.sin((deg * Math.PI) / 180)];
const STAR_AT: [number, number, number][] = [[90, 68, -90], [90, 68, 30], [90, 68, 150]];
/** Δ: 앞 권선의 끝이 다음 권선의 시작이다 */
const P1: [number, number] = [90, 26];
const P2 = end(P1[0], P1[1], 60) as [number, number];
const P3 = end(P2[0], P2[1], 180) as [number, number];
const DELTA_AT: [number, number, number][] = [[...P1, 60], [...P2, 180], [...P3, -60]];
const OPEN_AT: [number, number, number][] = [[46, 30, 0], [46, 62, 0], [46, 94, 0]];

/** 타이머가 Y를 떼고 Δ를 붙이는 차례와, 그 사이에 둘이 겹치지 않는 까닭을 알게 된다 */
export default function StarDelta() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(YD.period, host);
  const t = useTime(clock);
  const s = starDelta(clock.phase * YD.period);
  const at = t * 30;
  const shape = s.mcy ? STAR_AT : s.mcd ? DELTA_AT : OPEN_AT;
  const now = s.mcy ? ['Y 결선', '권선 전압: 선간전압의 1/√3', 'Δ로 바로 넣을 때의', '선전류 1/3, 토크 1/3'] : s.mcd ? ['Δ 결선', '권선 전압: 선간전압 그대로', '정상 운전이다', ''] : s.mc ? ['바꾸는 중', 'Y는 꺼지고 Δ는 아직', '권선에 전류가 없다', ''] : ['정지', '권선에 전류가 없다', '', ''];
  const caption = s.off ? '정지 단추를 눌러 MC가 떨어진다.' : s.on ? '기동 단추를 눌러 MC, T, MCY가 붙는다.' : s.mcy ? `MC가 자기유지하고 Y로 기동한다. 타이머 ${s.elapsed.toFixed(0)}초(설정 ${YD.setting}초)` : s.mcd ? 'T-a와 MCY-b를 지나 MCD가 붙어 Δ로 운전한다.' : s.mc ? '설정 시간이 되어 T-b가 MCY를 껐다.' : '멈춰 있다.';
  return (
    <FigFrame title="Y-Δ 기동의 차례" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="누름단추, 타이머, Y와 Δ 전자접촉기의 조작회로">
            <path d="M16 8L344 8M16 212L344 212" stroke="var(--text)" strokeWidth={1.8} />
            <Line d="M48 8L48 24" live={s.mc} at={at} />
            <Contact x={48} y={34} kind="b" closed={!s.off} live={s.mc} label="정지" button pressed={s.off} />
            <Line d="M48 44L48 56" live={s.mc} at={at} />
            <Line d="M48 56L48 68" live={s.mc && s.on} at={at} />
            <Line d="M48 56L100 56L100 68" live={s.mc} at={at} />
            <Contact x={48} y={78} kind="a" closed={s.on} live={s.mc && s.on} label="기동" button pressed={s.on} />
            <Contact x={100} y={78} kind="a" closed={s.mc} live={s.mc} label="MC-a" />
            <Line d="M48 88L48 102" live={s.mc && s.on} at={at} />
            <Line d="M100 88L100 102L48 102" live={s.mc} at={at} />
            <Line d="M48 102L48 169" live={s.mc} at={at} />
            <Coil x={48} y={186} live={s.mc} label="MC" r={17} />
            <Line d="M48 203L48 212" live={s.mc} at={at} />
            {/* 가로 줄에서 타이머, Y, Δ 로 갈라진다 */}
            <Line d="M48 102L140 102L140 169" live={s.mc} at={at} />
            <Coil x={140} y={186} live={s.mc} label="T" r={17} />
            <Line d="M140 203L140 212" live={s.mc} at={at} />
            <Line d="M140 102L216 102L216 114" live={s.mcy} at={at} />
            <Contact x={216} y={124} kind="b" closed={!s.done} live={s.mcy} label="T-b" />
            <Line d="M216 134L216 144" live={s.mcy} at={at} />
            <Contact x={216} y={154} kind="b" closed={!s.mcd} live={s.mcy} label="MCD-b" />
            <Line d="M216 164L216 169" live={s.mcy} at={at} />
            <Coil x={216} y={186} live={s.mcy} label="MCY" r={17} />
            <Line d="M216 203L216 212" live={s.mcy} at={at} />
            <Line d="M216 102L300 102L300 114" live={s.mcd} at={at} />
            <Contact x={300} y={124} kind="a" closed={s.done} live={s.mcd} label="T-a" />
            <Line d="M300 134L300 144" live={s.mcd} at={at} />
            <Contact x={300} y={154} kind="b" closed={!s.yHeld} live={s.mcd} label="MCY-b" />
            <Line d="M300 164L300 169" live={s.mcd} at={at} />
            <Coil x={300} y={186} live={s.mcd} label="MCD" r={17} />
            <Line d="M300 203L300 212" live={s.mcd} at={at} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 122" role="img" aria-label="전동기 고정자 권선 세 개의 연결 모양">
            {shape.map(([x, y, deg], i) => <Sym key={i} kind="L" x={x} y={y} rot={deg} len={LEN} color={COLORS[i]} width={s.mcy || s.mcd ? 3.4 : 1.4} />)}
            {shape.map(([x, y, deg], i) => {
              const [ex, ey] = end(x, y, deg);
              const [lx, ly] = shape === STAR_AT ? [ex + (i === 1 ? 10 : i === 2 ? -10 : -11), ey + (i === 0 ? 4 : 8)] : shape === DELTA_AT ? [[90, 18], [130, 76], [50, 76]][i] : [x - 12, y + 4];
              return <text key={i} x={lx} y={ly} fontSize="12" textAnchor="middle" fill={COLORS[i]}>{NAMES[i]}</text>;
            })}
            {now.map((line, i) => <text key={i} x={180} y={28 + i * 22} fontSize={i ? 12 : 14} fill="var(--text)">{line}</text>)}
          </svg>
          <TimeBar clock={clock} format={(q) => `${(q * YD.period).toFixed(1)}초`} />
          <p className="fig-note" aria-live="off">{caption}</p>
          <p className="fig-note">설정 시간 6초와 Y에서 Δ로 넘어가는 틈은 보이도록 정한 예다. 권선 U, V, W의 다른 끝은 MCY가 한 점에 묶거나, MCD가 다음 권선의 머리에 잇는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
