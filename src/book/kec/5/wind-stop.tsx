import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { STOPS } from './gen.math';

const OUTPUT = [{ value: 5, label: '5 kW' }, { value: 10, label: '10 kW' }, { value: 100, label: '100 kW' }, { value: 500, label: '500 kW' }];
const PLACE = [{ value: true, label: '인가 밀집 지역' }, { value: false, label: '그 밖의 지역' }];

/** 회전속도와 컷 아웃 풍속은 언제나, 나머지 이상상태는 출력, 지역, 발전소 용량의 조건이 맞을 때 자동정지장치가 필요하다 */
export default function WindStop() {
  const [kw, setKw] = useState(100);
  const [town, setTown] = useState(false);
  const [plant, setPlant] = useState(150);
  return (
    <FigFrame title="자동정지장치가 필요한 경우">
      {() => (
        <div className="fig-body">
          <div className="table-wrap">
            <table>
              <thead><tr><th>이상상태(조건)</th><th>자동정지</th></tr></thead>
              <tbody>
                {STOPS.map((s) => {
                  const on = s.need({ kw, plant, town });
                  return <tr key={s.what}><td>{s.what}<br /><small>{s.when}</small></td><td style={{ color: on ? 'var(--accent)' : 'var(--muted)', fontWeight: on ? 700 : 400, whiteSpace: 'nowrap' }}>{on ? '필요' : '대상 아님'}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
          <Seg label="풍력터빈 정격출력" options={OUTPUT} value={kw} onChange={setKw} />
          <Seg label="시설한 지역" options={PLACE} value={town} onChange={setTown} />
          <Slider label="발전소 용량" min={50} max={600} step={10} value={plant} onChange={setPlant} format={(v) => `${v} kVA`} />
          <p className="fig-note">표 532.5-1이다. 유압은 제어용 압유장치, 공기압은 압축공기장치, 전원전압은 전동식 제어장치의 것이다. 정격출력은 터빈(원동기) 하나의 값, 발전소 용량은 풍력발전소의 값이고, 둘을 따로 고른 것은 조건을 보이기 위해서다.</p>
        </div>
      )}
    </FigFrame>
  );
}
