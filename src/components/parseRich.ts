export type RichSegment =
  | { kind: 'text'; value: string }
  | { kind: 'math'; value: string; display: boolean }
  | { kind: 'bold'; value: string };

const RE = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*([^*]+?)\*\*/g;

export function parseRich(src: string): RichSegment[] {
  const out: RichSegment[] = [];
  let last = 0;
  RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RE.exec(src))) {
    if (m.index > last) out.push({ kind: 'text', value: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: 'math', value: m[1].trim(), display: true });
    else if (m[2] !== undefined) out.push({ kind: 'math', value: m[2].trim(), display: false });
    else out.push({ kind: 'bold', value: m[3] });
    last = RE.lastIndex;
  }
  if (last < src.length) out.push({ kind: 'text', value: src.slice(last) });
  return out;
}

/** 굵은 글씨 속의 수식까지 모두 */
export function extractMath(src: string): { tex: string; display: boolean }[] {
  return parseRich(src).flatMap((s) => (s.kind === 'math' ? [{ tex: s.value, display: s.display }] : s.kind === 'bold' ? extractMath(s.value) : []));
}

const NBSP = '\u00a0';
/** 수식 뒤에 띄어 적은 조사와 '이다' */
const JOSA = /^ (?=(은|는|이|가|을|를|의|도|만|에|에는|에도|에만|에서|에서는|에서의|로|로는|로도|로만|으로|으로는|와|과|만큼|만의|만으로|까지|까지만|부터|보다|마다|처럼|씩|뿐|뿐이다|뿐이므로|이다|다|이고|이며|이면|면|이므로|이지만|이나|이라|라|이라고|라고|인|일|임)([\s.,)!?·:;]|$))/;
const UNIT = '[A-Za-zμΩ°%℃]';

/** glue: 줄을 바꾸지 않고 붙여 두는 것(수식과 그 앞뒤에 붙은 글자) */
export type Piece = RichSegment | { kind: 'glue'; parts: RichSegment[] };

/** 화면에 놓기 좋게 다듬는다: 수식 뒤의 조사는 수식에 붙이고, 수식과 조사, 수와 단위 사이에서는 줄을 바꾸지 않는다 */
export function tidy(segs: RichSegment[]): Piece[] {
  const out: Piece[] = [];
  const inline = (s?: RichSegment) => s?.kind === 'math' && !s.display;
  segs.forEach((s, i) => {
    const last = out.at(-1);
    if (s.kind === 'text') {
      // '4 m(케이블)'은 여는 괄호 앞에서 줄을 바꿀 수 있게 둔다. 좁은 표가 옆으로 밀리지 않는다
      let v = s.value.replace(new RegExp(`(\\d|몇) (${UNIT}[^ (]*)(\\(?)`, 'g'), (_, n: string, unit: string, open: string) => `${n}${NBSP}${unit}${open && '\u200b('}`);
      if (inline(segs[i - 1]) && last?.kind === 'glue') {
        v = v.replace(JOSA, '').replace(new RegExp(`^ (?=${UNIT})`), NBSP);
        const [stuck] = /^[^ \n[\]]*/.exec(v)!; // [링크](…) 는 쪼개지 않는다
        if (stuck) last.parts.push({ kind: 'text', value: stuck });
        v = v.slice(stuck.length);
      }
      if (v) out.push({ kind: 'text', value: v });
    } else if (!inline(s)) out.push(s);
    else if (last?.kind === 'glue') last.parts.push(s);
    else {
      const parts: RichSegment[] = [s];
      const stuck = last?.kind === 'text' ? /[^ \n[\]]*$/.exec(last.value)![0] : '';
      if (stuck && last?.kind === 'text') {
        parts.unshift({ kind: 'text', value: stuck });
        last.value = last.value.slice(0, -stuck.length);
        if (!last.value) out.pop();
      }
      out.push({ kind: 'glue', parts });
    }
  });
  return out;
}
