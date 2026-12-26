/** 소호 3D 와 그 아래 파형이 함께 쓰는 값: 한 바퀴의 초, 그리는 주기 수, 접점이 벌어지는 때 [주기] */
export const PERIOD = 10;
export const TOP_CYCLES = 2;
export const SEP = 0.35;

/** 위의 고정 접점 밑면의 높이 */
export const FACE = 0.35;
/** 다 벌어진 틈(크게 그렸다) */
export const GAP = 0.6;
/** 아래 뚜껑의 가운데 높이와 두께 */
export const LID = { y: -1.7, h: 0.1 };
/** 가스차단기의 압축 실린더(닫힌 때의 위아래 끝). 가동 접점과 함께 GAP 까지 내려온다 */
export const PUFFER = { top: -0.175, bottom: -0.95 };
/** 고정 피스톤 */
export const PISTON = { y: -0.86, h: 0.08 };
