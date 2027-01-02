import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { ALLOWED, NO_CABTYRE, type Hazard, type Wiring } from './special.math';

const PLACES: { value: Hazard; label: string; eg: string; note: string }[] = [
  { value: 'dustX', label: '폭연성 먼지', eg: '마그네슘·알루미늄 가루, 화약류 가루', note: '불꽃 하나에도 폭발한다. 합성수지관은 안 되고, 금속관은 5산 이상의 나사로 잇는다.' },
  { value: 'dust', label: '가연성 먼지', eg: '소맥분·전분·유황', note: '합성수지관(두께 2 mm 미만과 난연성 없는 콤바인덕트 관은 제외)도 쓴다.' },
  { value: 'gas', label: '가연성 가스', eg: '가연성 가스, 인화성 물질의 증기', note: '금속관이나 케이블만 쓰고, 전기기계기구는 방폭구조로 한다.' },
  { value: 'goods', label: '위험물', eg: '셀룰로이드·성냥·석유류', note: '합성수지관·금속관·케이블을 쓴다.' },
  { value: 'powder', label: '화약류 저장소', eg: '조명 전원 설비만 시설', note: '원칙은 시설 금지다. 조명 전원만 대지전압 300 V 이하, 전폐형이나 폭발방지형 기구로 둔다.' },
];
const METHODS: { key: Wiring; name: string }[] = [{ key: 'metal', name: '금속관' }, { key: 'cable', name: '케이블' }, { key: 'pvc', name: '합성수지관' }];

/** 장소를 바꾸면 쓸 수 있는 저압 옥내배선 공사가 바뀌는 것을 본다 */
export default function HazardPlaces() {
  const [place, setPlace] = useState<Hazard>('dustX');
  const now = PLACES.find((q) => q.value === place)!;
  return (
    <FigFrame title="위험한 장소에서 쓸 수 있는 배선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label={`${now.label}: ${METHODS.filter((m) => ALLOWED[place][m.key]).map((m) => m.name).join(', ')} 사용`}>
            <text x={180} y={18} textAnchor="middle" fontSize="13" fill="var(--text)">{now.eg}</text>
            {METHODS.map((m, i) => {
              const ok = ALLOWED[place][m.key];
              const x = 12 + i * 114;
              return (
                <g key={m.key}>
                  <rect x={x} y={34} width={108} height={104} rx={8} fill="var(--surface)" stroke={ok ? 'var(--accent)' : 'var(--muted)'} strokeWidth={ok ? 2.5 : 1} strokeDasharray={ok ? undefined : '5 4'} />
                  <text x={x + 54} y={62} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--text)">{m.name}</text>
                  {m.key === 'cable' && NO_CABTYRE[place] && <text x={x + 54} y={128} textAnchor="middle" fontSize="12" fill="var(--text)">캡타이어 제외</text>}
                  <text x={x + 54} y={102} textAnchor="middle" fontSize="16" fontWeight={700} fill={ok ? 'var(--accent)' : 'var(--bad)'}>{ok ? '쓴다' : '못 쓴다'}</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <Seg label="장소" options={PLACES.map(({ value, label }) => ({ value, label }))} value={place} onChange={setPlace} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{now.note}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
