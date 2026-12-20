import { Fragment, useMemo, type ElementType } from 'react';
import { parseRich } from './parseRich';
import { Tex } from './Tex';

export function RichText({ text, as: Tag = 'span' }: { text: string; as?: ElementType }) {
  const segs = useMemo(() => parseRich(text), [text]);
  return (
    <Tag className="rich">
      {segs.map((s, i) =>
        s.kind === 'text' ? <Fragment key={i}>{s.value}</Fragment>
        : s.kind === 'bold' ? <strong key={i}>{s.value}</strong>
        : <Tex key={i} tex={s.value} display={s.display} />,
      )}
    </Tag>
  );
}
