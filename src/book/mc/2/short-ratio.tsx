import { useId } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { GAP, impedanceAt, openCircuit, ratedShortField, shortCircuit } from './sync-short.math';

interface P { stage: number; k: number; i: number }
const STEPS: { title: string; text: string; p: P }[] = [
  { title: '무부하로 돌리며 전압을 잰다', p: { stage: 1, k: 1.25, i: 0 }, text: '계자전류를 올리면 처음에는 전압이 곧게 오르다가 철이 **포화**하며 눕는다. 점선은 포화가 없을 때의 **공극선**이다.' },
  { title: '정격전압을 내는 계자전류', p: { stage: 2, k: 1.25, i: 0 }, text: '전압이 정격(100%)이 되는 계자전류를 읽는다. 이것이 $I_{f0}$ 다. 가로축은 이 값을 100%로 잡았다.' },
  { title: '단자를 단락하고 전류를 잰다', p: { stage: 3, k: 1.25, i: 0 }, text: '같은 속도로 돌리며 세 단자를 단락한다. 계자전류를 올리면 전기자 전류는 **곧은 선**으로 늘어난다.' },
  { title: '정격전류를 내는 계자전류', p: { stage: 4, k: 1.25, i: 0 }, text: '단락전류가 정격(100%)이 되는 계자전류 $I_{fs}$ 를 읽는다. $I_{f0}$ 보다 적게 흘려도 정격전류가 흐른다.' },
  { title: '두 값의 비가 단락비다', p: { stage: 5, k: 1.25, i: 0 }, text: '$K_s=I_{f0}/I_{fs}=100/80=1.25$ 다. $I_{f0}$ 를 흘린 채 단락하면 정격의 1.25배가 흐른다.' },
  { title: '단락비가 작은 기계', p: { stage: 5, k: 0.8, i: 0 }, text: '단락선이 누워 $I_{fs}$ 가 $I_{f0}$ 보다 커진다. 정격전압을 내는 계자전류로는 정격전류도 흘리지 못한다.' },
];
const S = makeScale({ x0: 36, x1: 344, y0: 22, y1: 192 }, [0, 1.4], [0, 1.8]);
const pct = (v: number) => Math.round(v * 100);

function Graph({ p }: { p: P }) {
  const id = useId();
  const { stage, k, i } = p;
  const ifs = ratedShortField(k);
  const V = openCircuit(i);
  const I = shortCircuit(i, k);
  const drop = (x: number, color: string) => <path d={`M${S.x(x)} ${S.y(1)}V${S.y(0)}`} stroke={color} strokeWidth={1.4} strokeDasharray="4 3" />;
  const line1 = i > 0 ? `I_f ${pct(i)}%: 전압 ${pct(V)}%, 단락전류 ${pct(I)}%`
    : stage === 1 ? '전압: 무부하에서 잰 단자전압' : stage === 2 ? 'I_{f0} = 100%' : stage === 3 ? '단락전류: 정격전류를 100%로' : `I_{f0} = 100%, I_{fs} = ${pct(ifs)}%`;
  const line2 = i > 0 ? `Z_s = 전압 ÷ 단락전류 = ${impedanceAt(i, k).toFixed(2)} pu`
    : stage === 5 ? `K_s = 100 ÷ ${pct(ifs)} = ${k.toFixed(2)}` : '';
  return (
    <svg className="viz-svg" viewBox="0 0 360 258" role="img" aria-label="계자전류에 따른 무부하 전압과 3상 단락전류의 두 곡선에서 단락비를 읽는 그래프">
      <clipPath id={id}><rect x={36} y={22} width={308} height={170} /></clipPath>
      {[0.5, 1, 1.5].map((v) => (
        <g key={v}>
          <line x1={36} y1={S.y(v)} x2={344} y2={S.y(v)} stroke="var(--line)" strokeWidth={v === 1 ? 1.6 : 0.8} />
          <text x={31} y={S.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{pct(v)}</text>
        </g>
      ))}
      <path d="M36 22V192H344" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
      <text x={36} y={13} fontSize="12" fill="var(--muted)">전압·전류 [% 정격]</text>
      <g clipPath={`url(#${id})`} fill="none">
        <path d={`M${S.x(0)} ${S.y(0)}L${S.x(1.4)} ${S.y(1.4 * GAP)}`} stroke="var(--muted)" strokeWidth={1.3} strokeDasharray="5 4" />
        <path d={S.path(openCircuit)} stroke="var(--text)" strokeWidth={2.4} />
        {stage >= 3 && <path d={S.path((x) => shortCircuit(x, k))} stroke="var(--flow)" strokeWidth={2.4} />}
      </g>
      {stage >= 2 && <>{drop(1, 'var(--text)')}<circle cx={S.x(1)} cy={S.y(1)} r={4} fill="var(--text)" /><text x={S.x(1)} y={207} fontSize="12" textAnchor="middle" fill="var(--text)">{svgSub('I_{f0}')}</text></>}
      {stage === 2 && ([['a', 0, 8, -6], ['b', 1 / GAP, -7, -6], ['c', 1, 8, 15]] as const).map(([name, x, dx, dy]) => (
        <g key={name}>
          <circle cx={S.x(x)} cy={S.y(1)} r={3.5} fill="var(--text)" />
          <text x={S.x(x) + dx} y={S.y(1) + dy} fontSize="13" textAnchor="middle" fill="var(--text)">{name}</text>
        </g>
      ))}
      {stage >= 4 && <>{drop(ifs, 'var(--flow)')}<circle cx={S.x(ifs)} cy={S.y(1)} r={4} fill="var(--flow)" /><text x={S.x(ifs)} y={207} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub('I_{fs}')}</text></>}
      {i > 0 && <g>
        <path d={`M${S.x(i)} 22V192`} stroke="var(--muted)" strokeWidth={1.4} />
        <circle cx={S.x(i)} cy={S.y(V)} r={4.5} fill="var(--text)" />
        <circle cx={S.x(i)} cy={S.y(I)} r={4.5} fill="var(--flow)" />
      </g>}
      <text x={344} y={222} fontSize="11" textAnchor="end" fill="var(--muted)">{svgSub('계자전류 I_f →')}</text>
      <text x={14} y={238} fontSize="13" fill="var(--text)">{svgSub(line1)}</text>
      <text x={14} y={254} fontSize="13" fill="var(--text)">{svgSub(line2)}</text>
    </svg>
  );
}

/** 단락비는 두 곡선이 정격에 닿는 두 계자전류의 비이고, 동기임피던스(pu)의 역수다 */
export default function ShortRatio() {
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="두 곡선에서 단락비 읽기">
      {() => (
        <>
          <p className="legend-row">
            <span><i style={{ background: 'var(--text)' }} />무부하 전압</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />공극선</span>
            {p.stage >= 3 && <span><i style={{ background: 'var(--flow)' }} />단락전류</span>}
          </p>
          <Graph p={p} />
          <div className="fig-body">
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="단락비" options={[{ value: 1.25, label: '단락비 1.25' }, { value: 0.8, label: '단락비 0.8' }]} value={p.k} onChange={(k) => change({ k, stage: 5 })} />
              <Slider label="계자전류 I_f" min={0} max={1.4} step={0.2} value={p.i} onChange={(i) => change({ i, stage: 5 })} format={(v) => (v > 0 ? `${pct(v)}%` : '고르지 않음')} />
            </details>
            <Guide {...guide} />
            <p className="fig-note">곡선의 굽은 모양과 두 단락비는 보기로 정한 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
