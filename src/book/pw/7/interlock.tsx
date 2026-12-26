import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { useEase } from '../../../motion/useEase';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import type { InterlockParams } from './interlock.scene';
import { START, flows, lock, operate, type Board, type Note, type Part } from './switching.math';

const scene = () => import('./interlock.scene');

const NOTES: Record<Note, (last: Part | null) => string> = {
  start: () => '세 개가 모두 닫혀 부하에 전류가 흐른다. 단추로 하나씩 열어 보자.',
  blocked: () => '인터록이 막았다. 차단기가 닫혀 있다. 단로기는 아크를 끄지 못하므로 차단기를 먼저 연다.',
  arc: (last) => `부하 전류를 단로기로 끊었다. 아크가 꺼지지 않고 전류가 계속 흐른다. ${last === 'ds1' ? '차단기의 전원 쪽이라, 단락으로 번지면 더 위의 차단기가 끊어야 한다.' : '차단기를 열면 꺼진다.'}`,
  make: () => '전류가 흐를 길을 단로기로 이었다. 닿기 직전에 아크가 튀어 접점이 상한다. 검은 자국이 그것이다.',
  busy: () => '아크가 이어지는 동안에는 다른 단로기를 건드리지 않는다. 차단기를 열거나 처음 상태로 되돌리자.',
  cbOpen: () => '차단기가 부하전류를 끊었다. 이제 전류가 없으니 단로기를 연다. 부하 쪽(DS2)이 먼저다.',
  cbClose: () => '차단기를 넣었다. 두 단로기가 모두 닫혀 있으면 전류가 흐른다. 전류를 잇고 끊는 일은 차단기가 맡는다.',
  ok: () => '전류가 없는 상태에서 여닫아 아크가 없다.',
  earlySource: () => '전류가 없어 아크는 없다. 하지만 권하는 차례는 부하 쪽(DS2)이 먼저다. 차단기가 덜 열렸다면 전원 쪽에서 사고가 난다.',
  earlyLoad: () => '전류가 없어 아크는 없다. 하지만 넣을 때는 전원 쪽(DS1)이 먼저다. 마지막에 잇는 단로기가 차단기의 부하 쪽이어야 한다.',
  backClose: () => '차단기가 닫힌 채 단로기를 건드렸다. 이번에는 다른 단로기가 열려 있어 전류가 없었을 뿐이다.',
};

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
          <Stage scene={scene} params={params} clock={clock} big={big} aspect={0.66} label="전원 쪽 단로기, 차단기, 부하 쪽 단로기가 한 줄로 이어진 3D 그림" />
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
            <p className="fig-note" aria-live="polite" style={{ minHeight: '6.4em' }}>{NOTES[board.note](board.last)}</p>
            <TimeBar clock={clock} format={(q) => `${(q * 4).toFixed(1)}초`} />
            <p className="fig-note">세 상 가운데 한 상만 그렸다. 차단기는 속을 비쳐 보였고 소호실은 줄였다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
