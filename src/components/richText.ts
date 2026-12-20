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

export function extractMath(src: string): { tex: string; display: boolean }[] {
  return parseRich(src)
    .filter((s): s is Extract<RichSegment, { kind: 'math' }> => s.kind === 'math')
    .map((s) => ({ tex: s.value, display: s.display }));
}
