import { RectifierFigure } from './single-phase';

const KINDS = ['three-half', 'three-full'] as const;

/** 세 상 가운데 전압이 가장 높은 상(돌아올 때는 가장 낮은 상)의 다이오드만 흐른다는 것을 알게 된다 */
export default function ThreePhase() {
  return <RectifierFigure title="3상 정류: 상이 번갈아 맡는다" kinds={KINDS} note="E는 반파에서는 상전압, 전파에서는 선간전압의 실효값이다. 파선은 세 상의 전압이다." />;
}
