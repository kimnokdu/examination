import { useEffect, useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { AT_AT, atShare, BOOSTER, BT_AT, btReturn, EARTH_SHARE, paths, TRAIN, type Edge, type Mode, type Wire } from './feeding.math';

const MODES = [{ value: 'direct', label: '직접급전' }, { value: 'bt', label: '흡상변압기(BT)' }, { value: 'at', label: '단권변압기(AT)' }] as const;
const X = (x: number) => 46 + x * 262;
/** 선로는 마지막 AT 너머까지 이어 그리고, 그 끝에 이름을 적는다 */
const END = 356;
const Y: Record<Wire, number> = { feed: 42, cat: 96, rail: 166, earth: 216 };
const GROUND = 188;
const FEED: Record<Mode, string> = { direct: '', bt: '부급전선', at: '급전선' };

/** 열차의 자리: 시간 막대의 0~1 을 선로의 앞뒤로 옮긴다 */
const place = (phase: number) => 0.06 + 0.84 * phase;

/** 설명(단추와 시간 막대를 움직여도 높이가 같게 가장 긴 글에 맞춘다) */
function explain(mode: Mode, x: number): string {
  if (mode === 'direct') return `전류는 레일로 돌아간다. 레일은 대지와 닿아 있어 일부(그림은 ${EARTH_SHARE * 100} %)가 대지로 샌다.`;
  if (mode === 'bt') {
    const up = btReturn(x);
    return up === 0
      ? '열차가 첫 BT 앞에 있다. 돌아오는 전류는 레일로 곧장 변전소에 간다.'
      : `레일의 전류는 ${up === BOOSTER[0] ? '첫' : '둘째'} 흡상선에서 부급전선으로 올라가 변전소로 돌아간다. BT가 그 전류를 끌어올린다.`;
  }
  const s = atShare(x);
  return s.left === 0
    ? `열차가 변전소와 AT1 사이에 있다. 레일 전류는 변전소로 ${s.a} A, AT1로 ${s.b} A 간다. AT는 받은 전류를 절반씩 두 선에 보낸다.`
    : `레일 전류는 AT1로 ${s.a} A, AT2로 ${s.b} A 간다. 변전소와 AT1 사이의 레일에는 전류가 없고, 변전소의 전류는 절반인 ${TRAIN / 2} A다.`;
}

/** 세 급전 방식에서 열차를 지난 전류가 레일, 대지, 귀선, 급전선 가운데 어디로 돌아가는지 */
export default function Feeding() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [mode, setMode] = useState<Mode>('direct');
  useEffect(() => { clock.seek(0.75); }, [clock]);
  useTime(clock);
  const x = place(clock.phase);
  const edges = paths(mode, x);
  const ends = (e: Edge) => ({ x1: X(e.a.x), y1: Y[e.a.wire], x2: X(e.b.x), y2: Y[e.b.wire] });

  // 흐르는 점: 전류의 크기에 비례해 빠르다
  const flow = (e: Edge, k: number) => {
    if (e.i === 0 || e.kind === 'sub' || (e.kind === 'coil' && mode === 'at')) return null;
    const p = ends(e);
    if (e.kind === 'train') p.y2 = 132; // 차체 안의 길은 그리지 않는다
    const [sx, sy, tx, ty] = e.i > 0 ? [p.x1, p.y1, p.x2, p.y2] : [p.x2, p.y2, p.x1, p.y1];
    return <Flow key={`f${k}`} d={`M${sx} ${sy}L${tx} ${ty}`} at={clock.t * 40 * (Math.abs(e.i) / TRAIN)} gap={13} r={2.4} />;
  };
  // 전류값: 선로 방향의 조각 가운데 길이가 넉넉한 것에 방향 표시와 함께 적는다
  const values = edges.filter((e) => e.kind === 'line' && e.i !== 0);
  const longest = new Map<string, Edge>();
  for (const e of values) {
    const key = `${e.a.wire}${e.i}`;
    const old = longest.get(key);
    if (!old || e.b.x - e.a.x > old.b.x - old.a.x) longest.set(key, e);
  }

  return (
    <FigFrame title="급전 방식과 전류의 길" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 228" role="img" aria-label="변전소에서 열차까지 전차선으로 간 전류가 돌아가는 길">
            <path d={`M34 ${GROUND}H354`} stroke="var(--muted)" strokeWidth={1.4} />
            <text x={354} y={GROUND + 15} fontSize="12" textAnchor="end" fill="var(--muted)">대지</text>
            {/* 전선과 레일 */}
            <path d={`M${X(0)} ${Y.cat}H${END}`} stroke="var(--m-copper)" strokeWidth={2.2} />
            <text x={END} y={Y.cat - 8} fontSize="12" textAnchor="end" fill="var(--text)">전차선</text>
            <path d={`M${X(0)} ${Y.rail}H${END}`} stroke="var(--muted)" strokeWidth={4} />
            <text x={END} y={Y.rail - 8} fontSize="12" textAnchor="end" fill="var(--text)">레일</text>
            {mode !== 'direct' && (
              <>
                <path d={`M${X(0)} ${Y.feed}H${END}`} stroke="var(--m-copper)" strokeWidth={2.2} />
                <text x={END} y={Y.feed - 8} fontSize="12" textAnchor="end" fill="var(--text)">{FEED[mode]}</text>
              </>
            )}
            {/* 변전소 */}
            <rect x={6} y={mode === 'direct' ? 82 : 28} width={34} height={mode === 'direct' ? 98 : 152} rx={4} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <path d={`M40 ${Y.cat}H${X(0)}M40 ${Y.rail}H${X(0)}${mode === 'direct' ? '' : `M40 ${Y.feed}H${X(0)}`}`} stroke="var(--text)" strokeWidth={1.6} />
            <text x={23} y={128} fontSize="12" textAnchor="middle" fill="var(--text)">변전</text>
            <text x={23} y={142} fontSize="12" textAnchor="middle" fill="var(--text)">소</text>

            {mode === 'bt' && BT_AT.map((b, k) => (
              <g key={b}>
                {/* BT: 전차선에 든 권선과 부급전선에 든 권선, 그 사이의 철심 */}
                <path d={`M${X(b) - 12} ${Y.cat}Q${X(b) - 6} ${Y.cat - 13} ${X(b)} ${Y.cat}Q${X(b) + 6} ${Y.cat - 13} ${X(b) + 12} ${Y.cat}M${X(b) - 12} ${Y.feed}Q${X(b) - 6} ${Y.feed + 13} ${X(b)} ${Y.feed}Q${X(b) + 6} ${Y.feed + 13} ${X(b) + 12} ${Y.feed}M${X(b) - 12} 66H${X(b) + 12}M${X(b) - 12} 72H${X(b) + 12}`} fill="none" stroke="var(--text)" strokeWidth={1.6} />
                <text x={X(b) + 16} y={73} fontSize="12" fill="var(--text)">{`BT${k + 1}`}</text>
              </g>
            ))}
            {mode === 'bt' && BOOSTER.map((b) => (
              <g key={b}>
                <path d={`M${X(b)} ${Y.rail}V${Y.cat + 6}a6 6 0 0 1 0 -12V${Y.feed}`} fill="none" stroke="var(--text)" strokeWidth={1.4} />
                <circle cx={X(b)} cy={Y.feed} r={2.6} fill="var(--text)" />
                <circle cx={X(b)} cy={Y.rail} r={2.6} fill="var(--text)" />
              </g>
            ))}
            {mode === 'bt' && <text x={X(BOOSTER[0]) + 5} y={73} fontSize="12" fill="var(--text)">흡상선</text>}
            {mode === 'at' && AT_AT.map((p, k) => {
              const tap = X(p) + (k === 0 ? 12 : -12);
              return (
              <g key={p}>
                {/* AT: 급전선과 전차선에 걸친 한 권선의 가운데를 레일에 잇는다 */}
                <path d={`M${X(p)} ${Y.feed}V50Q${X(p) + 10} 55 ${X(p)} 60Q${X(p) + 10} 65 ${X(p)} 70Q${X(p) + 10} 75 ${X(p)} 80Q${X(p) + 10} 85 ${X(p)} 90V${Y.cat}M${X(p)} 70H${tap}V${Y.cat - 7}a7 7 0 0 1 0 14V${Y.rail}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
                <circle cx={X(p)} cy={Y.feed} r={2.6} fill="var(--text)" />
                <circle cx={X(p)} cy={Y.cat} r={2.6} fill="var(--text)" />
                <circle cx={tap} cy={Y.rail} r={2.6} fill="var(--text)" />
                <text x={X(p) - (k === 0 ? 6 : 16)} y={74} fontSize="12" textAnchor="end" fill="var(--text)">{`AT${k + 1}`}</text>
              </g>
              );
            })}

            {/* 열차 */}
            <path d={`M${X(x)} ${Y.cat}V132M${X(x) - 7} ${Y.cat + 1}H${X(x) + 7}`} stroke="var(--text)" strokeWidth={1.6} />
            <rect x={X(x) - 17} y={132} width={34} height={28} rx={5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
            <text x={X(x)} y={150} fontSize="12" textAnchor="middle" fill="var(--accent)">열차</text>

            {edges.map((e, k) => (e.kind === 'coil' && mode === 'direct' ? <path key={`d${k}`} d={`M${X(e.a.x)} ${Y[e.a.wire]}V${Y[e.b.wire]}`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" /> : null))}
            {mode === 'direct' && <path d={`M${X(0)} ${Y.earth}H${X(x)}`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />}
            {edges.map(flow)}
            {[...longest.values()].map((e, k) => {
              const p = ends(e);
              const mid = (p.x1 + p.x2) / 2;
              if (p.x2 - p.x1 < 54) return null; // 좁은 조각에는 적지 않는다(값은 글에 있다)
              const d = e.i > 0 ? 1 : -1;
              return (
                <g key={`v${k}`}>
                  <path d={`M${mid + 7 * d} ${p.y1}L${mid - 3 * d} ${p.y1 - 5}V${p.y1 + 5}Z`} fill="var(--flow)" />
                  <text x={mid} y={e.a.wire === 'rail' ? p.y1 + 16 : p.y1 - 8} fontSize="12" textAnchor="middle" fill="var(--flow)">{`${Math.abs(e.i)} A`}</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(place(q) * 100)} %`} label="열차의 자리" />
            <Seg label="급전 방식" options={MODES} value={mode} onChange={setMode} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{explain(mode, x)}</p>
            <p className="fig-note">
              열차 전류 {TRAIN} A의 보기다. 변압기와 선로는 이상적이라고 보고, 한 순간의 방향을 그렸다(교류라 반 주기마다 모두 뒤집힌다). 간격은 실제와 다르다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
