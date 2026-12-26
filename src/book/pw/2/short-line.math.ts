/** 2-6 단거리 송전선로의 셈. 한 상(단상 등가회로)으로 본다. θ 는 도(+ 지상, − 진상) */
export function sendingEnd(Er: number, I: number, R: number, X: number, theta: number) {
  const t = (theta * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  /** E_r 과 나란한 몫과 수직인 몫 */
  const along = I * (R * c + X * s);
  const across = I * (X * c - R * s);
  const Es = Math.hypot(Er + along, across);
  return { along, across, Es, delta: (Math.atan2(across, Er + along) * 180) / Math.PI, exact: Es - Er };
}
/** 3상 선간전압 강하의 어림 [V]: √3·I(R cosθ + X sinθ) */
export const lineDrop = (I: number, R: number, X: number, theta: number) => Math.sqrt(3) * sendingEnd(1, I, R, X, theta).along;
/** 3상 선로손실 [W] */
export const lineLoss = (I: number, R: number) => 3 * I * I * R;

export type Keep = 'same' | 'wire' | 'power';
/**
 * 수전단 전압을 n 배로 올렸을 때의 값(처음을 1 로 본다). 거리와 역률은 그대로다.
 * same: 같은 전선으로 같은 전력, wire: 같은 전력을 같은 손실률로(전선을 바꾼다), power: 같은 전선에서 같은 손실률로
 * 저항 강하 IR 은 언제나 정해진다. 전체 강하는 전선을 바꾸면(wire) R 만 n² 배가 되어 R:X 를 모르면 정해지지 않으므로 null 이다
 */
export function stepUp(n: number, keep: Keep) {
  const power = keep === 'power' ? n * n : 1;
  const area = keep === 'wire' ? 1 / (n * n) : 1;
  const current = power / n;
  const loss = (current * current) / area;
  const rDrop = current / area;
  const drop = keep === 'wire' ? null : current;
  return { power, area, current, loss, lossRate: loss / power, rDrop, rDropRate: rDrop / n, drop, dropRate: drop === null ? null : drop / n };
}

export type Row = 'power' | 'area' | 'drop' | 'dropRate' | 'rDrop' | 'rDropRate' | 'loss' | 'lossRate';
/** 그림의 막대 차례. 전체 강하가 정해지지 않으면 저항 강하를 이름을 밝혀 보인다 */
export const rowsOf = (keep: Keep): Row[] => ['power', 'area', ...(keep === 'wire' ? (['rDrop', 'rDropRate'] as const) : (['drop', 'dropRate'] as const)), 'loss', 'lossRate'];
export const NOTE: Record<Keep, string> = {
  same: '같은 전선으로 같은 전력을 보낸다. 전류가 1/n 이 되어 강하는 1/n, 강하율과 손실률은 1/n² 이 된다.',
  wire: '전류가 1/n 이라 단면적을 1/n² 로 줄여도 손실률이 같다. 저항이 n² 배라 저항 강하 IR 은 n 배다. 리액턴스까지 합친 전체 강하는 R 과 X 의 비를 몰라 정해지지 않는다.',
  power: '같은 전선에서 손실률을 그대로 두면 보낼 수 있는 전력이 n² 배가 된다. 전류와 강하는 n 배, 강하율은 그대로다.',
};
