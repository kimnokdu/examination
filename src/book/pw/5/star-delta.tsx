import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { starDelta, ydBranches, ydCurrent, YD, type YdStage } from './motor.math';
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
/** 때마다 권선 옆에 적는 말 */
const NOW: Record<YdStage, string[]> = {
  off: ['정지', '권선에 전류가 없다'],
  Y: ['Y 결선', '권선 전압: 선간전압의 1/√3', 'Δ로 바로 넣을 때의', '선전류 1/3, 토크 1/3'],
  drop: ['Y가 떨어지는 중', 'MCY 코일은 꺼졌다', '접점은 아직 붙어 있어', 'Y로 전류가 흐른다'],
  gap: ['둘 다 떨어진 틈', 'MCY와 MCD의 주접점이', '모두 열려 있다', '권선에 전류가 없다'],
  D: ['Δ 결선', '권선 전압: 선간전압 그대로', '정상 운전이다'],
};

/** 코일과 접점을 뺀 배선 토막 */
const WIRE = (id: string) => /^(w\d|to|y\d|d\d)|\.ret$/.test(id);

/** 타이머가 Y를 떼고 Δ를 붙이는 차례와, 그 사이에 둘이 겹치지 않는 까닭을 알게 된다 */
export default function StarDelta() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(YD.period, host);
  const t = useTime(clock);
  const s = starDelta(clock.phase * YD.period);
  const at = t * 30;
  const shape = s.yMain ? STAR_AT : s.dMain ? DELTA_AT : OPEN_AT;
  const powered = s.yMain || s.dMain;
  const branches = ydBranches(s);
  const { live } = ydCurrent(branches);
  const on = (id: string) => live.has(id);
  const captions: Record<YdStage, string> = {
    off: s.off ? '정지 단추를 눌러 MC가 떨어진다.' : '멈춰 있다.',
    Y: s.on ? '기동 단추를 눌러 MC, T, MCY가 붙는다.' : `MC가 자기유지하고 Y로 기동한다. 타이머 ${s.elapsed.toFixed(0)}초(설정 ${YD.setting}초)`,
    drop: '설정 시간이 되어 T-b가 열리고 MCY 코일이 꺼졌다.',
    gap: 'MCY가 떨어져 MCY-b가 닫혔다. MCD 코일이 켜지고 접점은 붙는 중이다.',
    D: 'MCD가 붙어 Δ로 운전한다. MCD-b가 열려 MCY를 막는다.',
  };
  return (
    <FigFrame title="Y-Δ 기동의 차례" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="누름단추, 타이머, Y와 Δ 전자접촉기의 조작회로">
            <path d="M16 8L344 8M16 212L344 212" stroke="var(--text)" strokeWidth={1.8} />
            {branches.filter((q) => q.pts.length > 1 && WIRE(q.id)).map((q) => <Line key={q.id} d={`M${q.pts.map((pt) => pt.join(' ')).join('L')}`} live={on(q.id)} at={at} />)}
            <Contact x={48} y={34} kind="b" closed={!s.off} live={on('stop')} label="정지" button pressed={s.off} />
            <Contact x={48} y={78} kind="a" closed={s.on} live={on('start')} label="기동" button pressed={s.on} />
            <Contact x={100} y={78} kind="a" closed={s.mc} live={on('mca')} label="MC-a" />
            <Contact x={216} y={124} kind="b" closed={!s.done} live={on('tb')} label="T-b" />
            <Contact x={216} y={154} kind="b" closed={!s.dMain} live={on('mcdb')} label="MCD-b" />
            <Contact x={300} y={124} kind="a" closed={s.done} live={on('ta')} label="T-a" />
            <Contact x={300} y={154} kind="b" closed={!s.yMain} live={on('mcyb')} label="MCY-b" />
            <Coil x={48} y={186} live={on('MC')} label="MC" r={17} />
            <Coil x={140} y={186} live={on('T')} label="T" r={17} />
            <Coil x={216} y={186} live={on('MCY')} label="MCY" r={17} />
            <Coil x={300} y={186} live={on('MCD')} label="MCD" r={17} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 122" role="img" aria-label="전동기 고정자 권선 세 개의 연결 모양">
            {shape.map(([x, y, deg], i) => <Sym key={i} kind="L" x={x} y={y} rot={deg} len={LEN} color={COLORS[i]} width={powered ? 3.4 : 1.4} />)}
            {shape.map(([x, y, deg], i) => {
              const [ex, ey] = end(x, y, deg);
              const [lx, ly] = shape === STAR_AT ? [ex + (i === 1 ? 10 : i === 2 ? -10 : -11), ey + (i === 0 ? 4 : 8)] : shape === DELTA_AT ? [[90, 18], [130, 76], [50, 76]][i] : [x - 12, y + 4];
              return <text key={i} x={lx} y={ly} fontSize="12" textAnchor="middle" fill={COLORS[i]}>{NAMES[i]}</text>;
            })}
            {NOW[s.stage].map((line, i) => <text key={i} x={180} y={28 + i * 22} fontSize={i ? 12 : 14} fill="var(--text)">{line}</text>)}
          </svg>
          <TimeBar clock={clock} format={(q) => `${(q * YD.period).toFixed(1)}초`} />
          <p className="fig-note" aria-live="off">{captions[s.stage]}</p>
          <p className="fig-note">설정 시간 6초는 예이고, 접점이 떨어지고 붙는 짧은 틈은 보이도록 늘렸다. 권선 U, V, W의 다른 끝은 MCY가 한 점에 묶거나, MCD가 다음 권선의 머리에 잇는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
