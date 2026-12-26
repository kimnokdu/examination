import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { currents, IDLE, run, toggle, type RunState } from './motor.math';
import { Coil, Contact, Lamp, Line } from './parts/relay';

const STEPS: { title: string; text: string; p: RunState }[] = [
  { title: '대기', text: '아무것도 누르지 않았다. MC의 주접점이 열려 전동기는 멈춰 있고, 초록 표시등 GL만 켜진다.', p: IDLE },
  { title: '기동 단추를 누른다', text: '기동 단추(a접점)가 닫혀 코일 MC에 전류가 흐른다. MC가 붙으며 주접점과 보조접점 MC-a가 닫힌다.', p: run('on') },
  { title: '손을 뗀다: 자기유지', text: '단추는 열렸지만 전류는 닫힌 MC-a를 지나 코일로 간다. 코일이 제 접점으로 저를 붙들고 있는 것이 자기유지다.', p: run('on', 'on') },
  { title: '정지 단추를 누른다', text: '정지 단추(b접점)가 열려 길이 끊긴다. 코일이 꺼지고 MC-a도 열려 전동기가 멈춘다.', p: run('on', 'on', 'off') },
  { title: '손을 뗀다', text: '정지 단추는 다시 닫혔지만 MC-a가 이미 열려 있다. 코일은 꺼진 채다.', p: run('on', 'on', 'off', 'off') },
  { title: '과부하', text: '운전하다 과부하가 걸리면 열동계전기 THR가 b접점을 열어 코일을 끈다.', p: run('on', 'on', 'trip') },
  { title: '복귀', text: 'THR를 복귀시켜도 MC-a가 열려 있어 저절로 돌지 않는다. 기동 단추를 다시 눌러야 한다.', p: run('on', 'on', 'trip', 'trip') },
];

/** 기동 단추, 정지 단추, 과부하가 코일과 자기유지 접점을 어떻게 바꾸어 전동기를 돌리고 세우는지 알게 된다 */
export default function StartStop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const t = useTime(clock);
  const { p, change, guide } = useGuided(STEPS);
  const c = currents(p);
  const at = t * 30;
  const angle = c.main ? (clock.phase * 4 % 1) * 2 * Math.PI : 0;
  const press = (key: 'on' | 'off' | 'trip') => change(toggle(p, key));
  return (
    <FigFrame title="기동·정지 회로와 자기유지" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="왼쪽은 전동기의 주회로, 오른쪽은 누름단추와 전자접촉기의 조작회로">
            <text x={14} y={14} fontSize="12" fill="var(--muted)">주회로(3상)</text>
            <text x={150} y={14} fontSize="12" fill="var(--muted)">조작회로</text>
            {/* 주회로: 세 가닥을 한 줄로 */}
            <Line d="M40 24L40 42" live={c.main} at={at} />
            <rect x={30} y={42} width={20} height={22} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <text x={56} y={57} fontSize="12" fill="var(--text)">MCCB</text>
            <Line d="M40 64L40 102" live={c.main} at={at} />
            <Contact x={40} y={112} kind="a" closed={p.mc} live={c.main} label="MC" />
            <Line d="M40 122L40 152" live={c.main} at={at} />
            <rect x={30} y={152} width={20} height={26} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <text x={56} y={169} fontSize="12" fill="var(--text)">THR</text>
            <Line d="M40 178L40 206" live={c.main} at={at} />
            <circle cx={40} cy={232} r={26} fill="var(--surface)" stroke="var(--text)" strokeWidth={c.main ? 3.5 : 1.6} />
            <text x={40} y={237} fontSize="14" textAnchor="middle" fill="var(--text)">M</text>
            <circle cx={40 + 19 * Math.sin(angle)} cy={232 - 19 * Math.cos(angle)} r={4} fill="var(--flow)" opacity={c.main ? 1 : 0.25} />
            <text x={40} y={278} fontSize="12" textAnchor="middle" fill="var(--text)">{c.main ? '회전' : '정지'}</text>
            {/* 조작회로 */}
            <path d="M110 24L352 24M110 272L352 272" stroke="var(--text)" strokeWidth={1.8} />
            <Line d="M170 24L170 46" live={c.trunk} at={at} />
            <Contact x={170} y={56} kind="b" closed={!p.trip} live={c.trunk} label="THR" />
            <Line d="M170 66L170 100" live={c.trunk} at={at} />
            <Contact x={170} y={110} kind="b" closed={!p.off} live={c.trunk} label="정지" button pressed={p.off} />
            <Line d="M170 120L170 142" live={c.trunk} at={at} />
            <Line d="M170 142L170 154" live={c.button} at={at} />
            <Line d="M170 142L230 142L230 154" live={c.hold} at={at} />
            <Contact x={170} y={164} kind="a" closed={p.on} live={c.button} label="기동" button pressed={p.on} />
            <Contact x={230} y={164} kind="a" closed={p.mc} live={c.hold} label="MC-a" />
            <Line d="M170 174L170 190" live={c.button} at={at} />
            <Line d="M230 174L230 190L170 190" live={c.hold} at={at} />
            <Line d="M170 190L170 217" live={c.trunk} at={at} />
            <Coil x={170} y={232} live={c.trunk} label="MC" />
            <Line d="M170 247L170 272" live={c.trunk} at={at} />
            <Line d="M282 24L282 100" live={c.red} at={at} />
            <Contact x={282} y={110} kind="a" closed={p.mc} live={c.red} label="" />
            <Line d="M282 120L282 218" live={c.red} at={at} />
            <Lamp x={282} y={232} on={c.red} color="var(--bad)" label="RL" />
            <Line d="M282 246L282 272" live={c.red} at={at} />
            <Line d="M330 24L330 100" live={c.green} at={at} />
            <Contact x={330} y={110} kind="b" closed={!p.mc} live={c.green} label="" />
            <Line d="M330 120L330 218" live={c.green} at={at} />
            <Lamp x={330} y={232} on={c.green} color="var(--ok)" label="GL" />
            <Line d="M330 246L330 272" live={c.green} at={at} />
            <text x={282} y={288} fontSize="12" textAnchor="middle" fill="var(--text)">운전</text>
            <text x={330} y={288} fontSize="12" textAnchor="middle" fill="var(--text)">정지</text>
            <text x={272} y={140} fontSize="12" textAnchor="end" fill="var(--text)">MC-a</text>
            <text x={320} y={140} fontSize="12" textAnchor="end" fill="var(--text)">MC-b</text>
          </svg>
          <div className="chips">
            <button type="button" aria-pressed={p.on} onClick={() => press('on')}>기동 누름</button>
            <button type="button" aria-pressed={p.off} onClick={() => press('off')}>정지 누름</button>
            <button type="button" aria-pressed={p.trip} onClick={() => press('trip')}>과부하</button>
          </div>
          <Guide {...guide} />
          <TimeBar clock={clock} format={(q) => `${(q * 4).toFixed(1)}초`} />
          <p className="fig-note">켜진 단추를 다시 누르면 손을 뗀 것(과부하는 복귀)이다. 굵은 선과 움직이는 점이 전류다. 단추를 누른 상태가 보이도록 누른 채로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
