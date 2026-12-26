import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { useEase } from '../../../motion/useEase';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import type { InterlockParams } from './interlock.scene';
import { ARC, START, flows, lock, operate, say, type Board, type Part } from './switching.math';

const scene = () => import('./interlock.scene');
/** 크게 보기는 화면이 세로로 길어 모선과 부하가 잘리므로 물러서서 본다 */
const WIDE = { az: 14, el: 18, dist: 14.4, target: [0.05, 0.1, 0] as [number, number, number] };

/** 차단기를 먼저 열고 부하 쪽 단로기, 전원 쪽 단로기의 차례로 열어야 아크가 없고, 인터록은 차단기가 닫힌 동안 단로기를 잠근다 */
export default function Interlock() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const [board, setBoard] = useState<Board>(START);
  const target = useMemo(() => [board.ds1 ? 0 : 1, board.cb ? 0 : 1, board.ds2 ? 0 : 1], [board]);
  const open = useEase(target, 0.6);
  const params: InterlockParams = useMemo(() => ({ board, open }), [board, open]);
  const press = (part: Part) => setBoard((b) => operate(b, part));
  const on = flows(board);
  return (
    <FigFrame title="단로기 조작 순서와 인터록" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={params} clock={clock} big={big} view={big ? WIDE : undefined} aspect={0.66} label="전원 쪽 단로기, 차단기, 부하 쪽 단로기가 한 줄로 이어진 3D 그림" />
          <div className="fig-body">
            <div className="chips" role="group" aria-label="개폐기 조작">
              <button type="button" onClick={() => press('ds1')}>DS1 {board.ds1 ? '열기' : '넣기'}</button>
              <button type="button" onClick={() => press('cb')}>CB {board.cb ? '열기' : '넣기'}</button>
              <button type="button" onClick={() => press('ds2')}>DS2 {board.ds2 ? '열기' : '넣기'}</button>
            </div>
            <div className="chips" role="group" aria-label="인터록">
              <button type="button" aria-pressed={board.interlock} onClick={() => setBoard(lock)}>인터록 {board.interlock ? '켜짐' : '꺼짐'}</button>
              <button type="button" onClick={() => setBoard(START)}>처음 상태</button>
            </div>
            <p className="legend-row">
              <span>부하 전류 <strong>{on ? (board.arc ? '흐름(아크를 거쳐)' : '흐름') : '없음'}</strong></span>
            </p>
            <p className="fig-note" aria-live="polite" style={{ minHeight: '6.4em' }}>{say(board)}</p>
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i style={{ background: ARC }} />아크</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * 4).toFixed(1)}초`} />
            <p className="fig-note">세 상 가운데 한 상만 그렸다. 차단기는 속을 비쳐 보였고 소호실은 줄였다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
