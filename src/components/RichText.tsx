import { Fragment, useMemo, type ElementType, type ReactNode } from 'react';
import { parseRich, tidy, type Piece } from './parseRich';
import { Tex } from './Tex';

/** 수식과 굵은 글씨가 섞인 글. plain 은 보통 글자를 그리는 방법이다(기본서는 여기서 링크를 찾는다) */
export function Rich({ text, plain = (s) => s }: { text: string; plain?: (s: string) => ReactNode }) {
  const pieces = useMemo(() => tidy(parseRich(text)), [text]);
  const draw = (s: Piece, i: number): ReactNode => {
    switch (s.kind) {
      case 'text': return <Fragment key={i}>{plain(s.value)}</Fragment>;
      case 'bold': return <strong key={i}><Rich text={s.value} plain={plain} /></strong>;
      case 'math': return <Tex key={i} tex={s.value} display={s.display} />;
      case 'glue': return <span key={i} className="glue">{s.parts.map(draw)}</span>;
    }
  };
  return pieces.map(draw);
}

export function RichText({ text, as: Tag = 'span' }: { text: string; as?: ElementType }) {
  return <Tag className="rich"><Rich text={text} /></Tag>;
}
