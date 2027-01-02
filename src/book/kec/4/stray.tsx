import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { LEAK, RAIL, TRAIN } from './stray.math';

const MODES = [{ value: false, label: '대책 없음' }, { value: true, label: '배류장치 설치' }] as const;
const [CAT, TRACK, GROUND, PIPE] = [36, 128, 142, 200];
const [SUB, TR] = [42, 298];
/** 관에서 전류가 나가는 자리와 들어가는 자리, 배류선의 자리 */
const [OUT, IN, DRAIN] = [120, 262, 96];

/** 레일에서 땅으로 샌 직류는 매설 금속관을 타고 변전소 쪽으로 가다가, 나오는 곳에서 금속을 녹인다 */
export default function Stray() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [drain, setDrain] = useState(false);
  useTime(clock);
  const at = clock.t * 34;
  /** 녹아 파인 깊이(그림) */
  const bite = drain ? 0 : 2 + 7 * clock.phase;
  const inPath = `M${TR - 10} ${TRACK}Q${IN + 16} ${GROUND + 24} ${IN} ${PIPE - 6}`;
  const pipePath = drain ? `M${IN} ${PIPE}H${DRAIN}` : `M${IN} ${PIPE}H${OUT}`;
  const backPath = drain ? `M${DRAIN} ${PIPE}V${TRACK}H${SUB + 12}` : `M${OUT} ${PIPE - 6}Q${OUT - 20} ${GROUND + 20} ${SUB + 24} ${TRACK}`;
  return (
    <FigFrame title="누설전류와 전기부식" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="직류 전기철도의 레일에서 새어 나온 전류가 매설 금속관을 지나 변전소로 돌아가는 길">
            <path d={`M14 ${GROUND}H354`} stroke="var(--muted)" strokeWidth={1.4} />
            <text x={354} y={GROUND + 16} fontSize="12" textAnchor="end" fill="var(--muted)">대지</text>
            {/* 변전소: 위가 +, 아래가 − */}
            <rect x={6} y={24} width={SUB - 6} height={TRACK - 16} rx={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <text x={24} y={52} fontSize="15" textAnchor="middle" fill="var(--text)">+</text>
            <text x={24} y={82} fontSize="12" textAnchor="middle" fill="var(--text)">변전</text>
            <text x={24} y={96} fontSize="12" textAnchor="middle" fill="var(--text)">소</text>
            <text x={24} y={121} fontSize="15" textAnchor="middle" fill="var(--text)">−</text>
            <path d={`M${SUB} ${CAT}H354`} stroke="var(--m-copper)" strokeWidth={2.2} />
            <text x={354} y={CAT - 8} fontSize="12" textAnchor="end" fill="var(--text)">전차선</text>
            <path d={`M${SUB} ${TRACK}H354`} stroke="var(--muted)" strokeWidth={4} />
            <text x={354} y={TRACK - 8} fontSize="12" textAnchor="end" fill="var(--text)">레일</text>
            {/* 열차 */}
            <path d={`M${TR} ${CAT}V92M${TR - 7} ${CAT + 1}H${TR + 7}`} stroke="var(--text)" strokeWidth={1.6} />
            <rect x={TR - 20} y={92} width={40} height={30} rx={5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
            <text x={TR} y={112} fontSize="12" textAnchor="middle" fill="var(--accent)">열차</text>
            {/* 매설 금속관 */}
            <rect x={60} y={PIPE - 7} width={264} height={14} rx={7} fill="var(--m-steel)" stroke="var(--muted)" strokeWidth={1} />
            <text x={192} y={PIPE + 24} fontSize="12" textAnchor="middle" fill="var(--text)">매설 금속관</text>
            {bite > 0 && <path d={`M${OUT - bite * 1.5} ${PIPE - 7}Q${OUT} ${PIPE - 7 + bite * 2} ${OUT + bite * 1.5} ${PIPE - 7}Z`} fill="var(--bad)" />}
            {!drain && <text x={OUT - 12} y={PIPE + 24} fontSize="12" textAnchor="middle" fill="var(--bad)">여기가 녹는다</text>}
            <text x={IN + 26} y={PIPE + 24} fontSize="12" textAnchor="middle" fill="var(--text)">들어가는 곳</text>

            {/* 누설전류의 길 */}
            <path d={`${inPath}${pipePath}`} fill="none" stroke="var(--bad)" strokeWidth={1.4} strokeDasharray="5 4" />
            <path d={backPath} fill="none" stroke={drain ? 'var(--text)' : 'var(--bad)'} strokeWidth={drain ? 1.8 : 1.4} strokeDasharray={drain ? undefined : '5 4'} />
            {drain && (
              <>
                {/* 배류장치: 관에서 레일 쪽으로만 통하게 한다 */}
                <path d={`M${DRAIN - 8} 174H${DRAIN + 8}L${DRAIN} 160ZM${DRAIN - 8} 160H${DRAIN + 8}`} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.6} />
                <text x={DRAIN + 14} y={172} fontSize="12" fill="var(--text)">배류장치</text>
              </>
            )}
            <Flow d={inPath} at={at * 0.6} color="var(--bad)" gap={13} r={2.4} />
            <Flow d={pipePath} at={at * 0.6} color="var(--bad)" gap={13} r={2.4} />
            <Flow d={backPath} at={at * 0.6} color="var(--bad)" gap={13} r={2.4} />
            {/* 부하 전류 */}
            <Flow d={`M${SUB} ${CAT}H${TR}V92`} at={at} gap={15} />
            <Flow d={`M${TR - 10} ${TRACK}H${SUB}`} at={at} gap={15} />
            <text x={150} y={CAT - 8} fontSize="12" textAnchor="middle" fill="var(--flow)">{`${TRAIN.toLocaleString('en-US')} A`}</text>
            <path d={`M176 ${CAT}L166 ${CAT - 5}V${CAT + 5}Z`} fill="var(--flow)" />
            <text x={190} y={TRACK - 10} fontSize="12" textAnchor="middle" fill="var(--flow)">{`${RAIL} A`}</text>
            <path d={`M164 ${TRACK}L174 ${TRACK - 5}V${TRACK + 5}Z`} fill="var(--flow)" />
            <text x={196} y={PIPE - 14} fontSize="12" textAnchor="middle" fill="var(--bad)">{`누설 ${LEAK} A`}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} label="지난 시간" />
            <Seg label="매설관 쪽 대책" options={MODES} value={drain} onChange={setDrain} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>
              {drain
                ? '관과 레일 쪽을 전선과 배류장치로 잇는다. 전류가 흙을 지나지 않고 금속 길로 돌아가 관이 녹지 않는다.'
                : '전류가 금속에서 흙으로 나오는 곳에서 금속이 녹는다. 들어가는 쪽은 녹지 않는다. 레일에서도 전류가 나가는 곳은 녹는다.'}
            </p>
            <p className="fig-note">
              전류는 보기 값이고, 부식은 실제로는 오랜 시간에 걸쳐 일어난다. 배류장치의 그림은 한 가지 원리를 간단히 나타낸 것이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
