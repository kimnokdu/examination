import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { original, compared, samplePath } from './harmonic.math';

/** 대칭 조건에 따라 뒤집은 선이 원래 선과 일치하는지 확인한다. */
export default function Mirror() {
  const [mode, set] = useState('홀함수'),
    [wave, select] = useState('사인');
  return (
    <FigFrame title="대칭 조건을 대입한 한 주기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 215" role="img" aria-label="원래 파형과 대칭 변환한 파형의 비교">
            <path d="M30 100 H330 M180 16 V184" stroke="var(--muted)" />
            <path d={samplePath((x) => original(x - 0.5, wave))} fill="none" stroke="var(--accent)" strokeWidth={4} />
            <path
              d={samplePath((x) => compared(x - 0.5, mode, wave))}
              fill="none"
              stroke="var(--ph-a)"
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />
            <g fill="var(--text)" fontSize={13} textAnchor="middle">
              <text x={30} y={204}>
                −π
              </text>
              <text x={180} y={204}>
                0
              </text>
              <text x={330} y={204}>
                π
              </text>
            </g>
          </svg>
          <Seg
            label="원래 파형"
            options={['사인', '코사인', '사인+2차', '반파 정류'].map((value) => ({ value, label: value }))}
            value={wave}
            onChange={select}
          />
          <Seg
            label="검사"
            options={['짝함수', '홀함수', '반파 대칭'].map((value) => ({ value, label: value }))}
            value={mode}
            onChange={set}
          />
          <p className="fig-note">
            실선은 원래 파형, 점선은{' '}
            {mode === '짝함수'
              ? '좌우를 뒤집은 파형'
              : mode === '홀함수'
                ? '좌우와 위아래를 뒤집은 파형'
                : '반 주기 옮겨 위아래를 뒤집은 파형'}
            이다. 두 선이 포개지면 그 대칭이 있다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
