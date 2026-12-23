import { useState } from 'react';
import type { Concept } from '../../content/types';
import { Seg } from '../../visuals/common/Seg';
import { Visual } from '../../visuals/Visual';

/** 개념 카드의 그림. 여러 장이면 위의 버튼으로 바꿔 본다. 다른 개념으로 넘어갈 때는 key 로 다시 마운트한다. */
export default function ConceptVisual({ concept }: { concept: Concept }) {
  const [index, setIndex] = useState(0);
  if (!concept.visual) return null;
  const items = [{ label: concept.visualLabel ?? concept.title, spec: concept.visual }, ...(concept.moreVisuals ?? [])];
  return (
    <div className="concept-visual">
      {items.length > 1 && (
        <Seg label="그림 고르기" options={items.map(({ label }, i) => ({ value: i, label }))} value={index} onChange={setIndex} />
      )}
      <Visual spec={items[index].spec} />
    </div>
  );
}
