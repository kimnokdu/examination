import type { Object3D } from 'three';
import type { Kit } from './kit';

/** 보는 자리: 수평각·올려본각(도)과 거리, 바라보는 점 */
export interface View { az: number; el: number; dist: number; target?: [number, number, number] }

/** 장면 위에 뜨는 이름표. at 이 물체면 그 물체를 따라다닌다 */
export interface Label<P> {
  text: string | ((t: number, p: P) => string);
  at: Object3D | [number, number, number];
  /** 이름표 글자색(CSS 변수 이름) */
  color?: string;
  show?: (p: P) => boolean;
  /** 이 방향(물체 바깥쪽)이 뒤를 보면 흐리게 한다 */
  facing?: [number, number, number];
  /** 화면에서 비켜 놓는 거리(픽셀, 오른쪽과 아래가 +). 이름이 가리키는 것을 가리지 않게 한다 */
  off?: [number, number];
}

/** 3D 장면 하나. update 는 시각과 조작 값만으로 모든 자리를 다시 정한다(이전 상태에 기대지 않는다). */
export interface Scene3D<P> {
  view: View;
  object: Object3D;
  update(t: number, p: P): void;
  labels?: Label<P>[];
}
export type SceneFactory<P> = (kit: Kit) => Scene3D<P>;
