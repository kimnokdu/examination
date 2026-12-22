import type { ReactNode } from 'react';
import { htmlSub } from './sub';
export function Figure({ viewBox, title, caption, controls, children }: {
  viewBox: string; title?: string; caption?: ReactNode; controls?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="viz">
      <svg viewBox={viewBox} role="img" aria-label={title ?? '도해'} className="viz-svg">{children}</svg>
      {controls && <div className="viz-controls">{controls}</div>}
      {caption && <figcaption className="viz-caption">{typeof caption === 'string' ? htmlSub(caption) : caption}</figcaption>}
    </figure>
  );
}
