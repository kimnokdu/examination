import { Figure } from './common/Figure';
import { useSyncedState } from './common/useSyncedState';
import { emph } from './common/geom';
import { isFocus, type VisualBaseProps } from './types';

const SYSTEMS = ['TN-S', 'TN-C', 'TN-C-S', 'TT', 'IT'] as const;
type Sys = (typeof SYSTEMS)[number];
type Props = VisualBaseProps & { system?: Sys | string; showDepth?: boolean };

const VIEW = '0 0 360 230';
const DESC: Record<Sys, string> = {
  'TN-S': 'TN-S: 전원측 접지, N·PE 전 구간 분리 — 외함은 PE에 접속',
  'TN-C': 'TN-C: PEN 한 선으로 겸용 — 외함은 PEN에 접속',
  'TN-C-S': 'TN-C-S: 전원측은 PEN 겸용, 분기점 이후 N·PE 분리',
  TT: 'TT: 전원측 접지, 전원에서 오는 PE 없음 — 외함은 설비측 접지극에 접속',
  IT: 'IT: 전원측 비접지(또는 임피던스 Z 접지) — 외함은 설비측 접지극',
};
const BROWN = 'var(--wire-brown, #a9744f)';
const GRAY = 'var(--wire-gray, #868e96)';
const [LX, BX, NY, PENY, PEY] = [62, 250, 72, 82, 92];
const PH = [
  { k: 'L1', y: 28, c: BROWN },
  { k: 'L2', y: 42, c: 'var(--text)' },
  { k: 'L3', y: 56, c: GRAY },
];

/** 접지극: top에서 시작해 아래로 내려가는 막대 + 접지 기호. depth면 지표선·깊이 치수 표시 */
function Earth({ x, top, depth, side, label, color, width, dim, dashed }: {
  x: number; top: number; depth: boolean; side: 'left' | 'right'; label: string; color: string; width: number; dim: { color: string; width: number }; dashed?: boolean;
}) {
  const surface = Math.max(top, 124);
  const end = depth ? 164 : Math.max(top + 14, 140);
  const dx = side === 'right' ? x - 24 : x + 24;
  const da = side === 'right' ? 'end' : 'start';
  return (
    <g stroke={color} strokeWidth={width} fill="none" strokeDasharray={dashed ? '4 3' : undefined}>
      <line x1={x} y1={top} x2={x} y2={end} />
      <line x1={x - 12} y1={end} x2={x + 12} y2={end} />
      <line x1={x - 7} y1={end + 5} x2={x + 7} y2={end + 5} />
      <line x1={x - 3} y1={end + 10} x2={x + 3} y2={end + 10} />
      <text x={x} y={end + 28} fontSize="11" textAnchor="middle" fill={color} stroke="none">{label}</text>
      {depth && (
        <g>
          <line x1={x - 32} y1={surface} x2={x + 32} y2={surface} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
          <text x={x + (side === 'right' ? 36 : -36)} y={surface + 3} fontSize="11" textAnchor={side === 'right' ? 'start' : 'end'} fill="var(--muted)" stroke="none">지표</text>
          <g stroke={dim.color} strokeWidth={dim.width} strokeDasharray="none">
            <line x1={dx} y1={surface} x2={dx} y2={end} />
            <line x1={dx - 4} y1={surface} x2={dx + 4} y2={surface} />
            <line x1={dx - 4} y1={end} x2={dx + 4} y2={end} />
          </g>
          <text x={dx + (side === 'right' ? -6 : 6)} y={(surface + end) / 2 + 4} fontSize="11" textAnchor={da} fill={dim.color} stroke="none">지하 0.75 m 이상</text>
        </g>
      )}
    </g>
  );
}

export default function Grounding({ system = 'TN-S', showDepth = false, focus }: Props) {
  const [sys, setSys] = useSyncedState<string>(system);
  const cur: Sys = (SYSTEMS as readonly string[]).includes(sys) ? (sys as Sys) : 'TN-S';
  const N = emph(focus, 'N', 'var(--cc)', 2);
  const PE = emph(focus, 'PE', 'var(--ok)', 2);
  const PEN = emph(focus, 'PEN', 'var(--cc)', 2);
  const SE = emph(focus, 'sourceEarth', 'var(--text)', 1.8);
  const LE = emph(focus, 'localEarth', 'var(--text)', 1.8);
  const EX = emph(focus, 'exposed', 'var(--text)', 2);
  const DP = emph(focus, 'depth', 'var(--muted)', 1.2);
  const local = cur === 'TT' || cur === 'IT';
  const hasN = cur !== 'IT';

  const PEline = (x1: number, x2: number, y: number) => (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={PE.color} strokeWidth={PE.width} />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="var(--warn)" strokeWidth={PE.width} strokeDasharray="6 6" />
    </g>
  );
  const PENline = (x1: number, x2: number) => (
    <g>
      <line x1={x1} y1={PENY} x2={x2} y2={PENY} stroke={PEN.color} strokeWidth={PEN.width + 2} />
      <line x1={x1} y1={PENY} x2={x2} y2={PENY} stroke="var(--ok)" strokeWidth={1.4} strokeDasharray="5 5" />
    </g>
  );
  const neutralTarget = cur === 'TN-S' || cur === 'TT' ? NY : PENY;

  return (
    <Figure
      viewBox={VIEW}
      title={`${cur} 접지 계통`}
      caption={<>T: 대지에 직접 · I: 비접지/임피던스 · N: 전원 접지점에 접속 · S: 분리 · C: 겸용(PEN)<br /><strong>{DESC[cur]}</strong></>}
      controls={
        <div className="seg">
          {SYSTEMS.map((s) => (
            <button key={s} type="button" aria-pressed={cur === s} onClick={() => setSys(s)}>{s}</button>
          ))}
        </div>
      }
    >
      <circle cx={36} cy={56} r={22} fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <path d="M36 56 L36 70 M36 56 L24 44 M36 56 L48 44" fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <text x={36} y={20} fontSize="11" textAnchor="middle" fill="var(--muted)">2차(Y)</text>
      {PH.map((p) => (
        <g key={p.k}>
          <line x1={LX} y1={p.y} x2={BX} y2={p.y} stroke={p.c} strokeWidth={2} />
          <text x={LX + 4} y={p.y - 3} fontSize="11" fill={p.c}>{p.k}</text>
          <circle cx={BX + 10} cy={p.y} r={2.5} fill={p.c} stroke="none" />
          <line x1={BX} y1={p.y} x2={BX + 12} y2={p.y} stroke={p.c} strokeWidth={2} />
        </g>
      ))}
      {/* 중성점 → N 또는 PEN */}
      {hasN && <path d={`M36 56 L48 56 L48 ${neutralTarget} L${LX} ${neutralTarget}`} fill="none" stroke={neutralTarget === PENY ? PEN.color : N.color} strokeWidth={2} />}

      {cur === 'TN-S' && (
        <g>
          <line x1={LX} y1={NY} x2={BX + 12} y2={NY} stroke={N.color} strokeWidth={N.width} />
          <text x={LX + 4} y={NY - 3} fontSize="11" fill={N.color}>N</text>
          {PEline(36, BX + 12, PEY)}
          <text x={LX + 4} y={PEY - 3} fontSize="11" fill={PE.color}>PE</text>
        </g>
      )}
      {cur === 'TN-C' && (
        <g>
          {PENline(LX, BX + 12)}
          <text x={LX + 4} y={PENY - 4} fontSize="11" fill={PEN.color}>PEN</text>
        </g>
      )}
      {cur === 'TN-C-S' && (
        <g>
          {PENline(LX, 150)}
          <text x={LX + 4} y={PENY - 4} fontSize="11" fill={PEN.color}>PEN</text>
          <circle cx={150} cy={PENY} r={3} fill="currentColor" stroke="none" />
          <path d={`M150 ${PENY} L160 ${NY} L${BX + 12} ${NY}`} fill="none" stroke={N.color} strokeWidth={N.width} />
          {PEline(160, BX + 12, PEY + 0)}
          <path d={`M150 ${PENY} L160 ${PEY}`} fill="none" stroke={PE.color} strokeWidth={PE.width} />
          <text x={170} y={NY - 3} fontSize="11" fill={N.color}>N</text>
          <text x={170} y={PEY + 12} fontSize="11" fill={PE.color}>PE</text>
        </g>
      )}
      {cur === 'TT' && (
        <g>
          <line x1={LX} y1={NY} x2={BX + 12} y2={NY} stroke={N.color} strokeWidth={N.width} />
          <text x={LX + 4} y={NY - 3} fontSize="11" fill={N.color}>N</text>
        </g>
      )}

      {/* 설비(노출도전부 = 외함) */}
      <rect x={BX + 12} y={18} width={86} height={96} fill="none" stroke={EX.color} strokeWidth={EX.width} />
      <text x={BX + 55} y={48} fontSize="12" textAnchor="middle" fill={isFocus(focus, 'exposed') ? EX.color : 'currentColor'}>설비 외함</text>
      <text x={BX + 55} y={64} fontSize="11" textAnchor="middle" fill={isFocus(focus, 'exposed') ? EX.color : 'var(--muted)'}>(노출도전부)</text>
      {(cur === 'TN-S' || cur === 'TN-C-S') && <circle cx={BX + 12} cy={PEY} r={3} fill={PE.color} stroke="none" />}
      {cur === 'TN-C' && <circle cx={BX + 12} cy={PENY} r={3} fill={PEN.color} stroke="none" />}

      {/* 전원측 접지 */}
      <Earth x={36} top={cur === 'IT' ? 110 : 78} depth={showDepth && !local} side="left" label={cur === 'IT' ? '비접지/Z' : '전원측 접지'} color={SE.color} width={SE.width} dim={DP} dashed={cur === 'IT'} />
      {cur === 'IT' && (
        <g>
          <line x1={36} y1={78} x2={36} y2={98} stroke={SE.color} strokeWidth={SE.width} />
          <rect x={28} y={98} width={16} height={12} fill="none" stroke={SE.color} strokeWidth={SE.width} />
          <text x={50} y={108} fontSize="11" fill={SE.color}>Z(또는 비접지)</text>
        </g>
      )}
      {/* 설비측 접지 */}
      {local && <Earth x={BX + 40} top={114} depth={showDepth} side="right" label="설비측 접지" color={LE.color} width={LE.width} dim={DP} />}
    </Figure>
  );
}
