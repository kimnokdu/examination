import { Visual } from '../visuals/Visual';
import type { VisualSpec } from '../content/types';
import { FigFrame } from './FigFrame';
import type { FigRef } from './parse';

/** 앱에 있던 도해를 기본서 그림의 틀에 넣는다 */
export function Viz({ viz }: { viz: NonNullable<FigRef['viz']> }) {
  return <FigFrame title={viz.title}>{() => <div className="fig-body"><Visual spec={{ type: viz.type, props: viz.props } as VisualSpec} /></div>}</FigFrame>;
}
