import { getSubject } from '../content';
import type { SubjectId } from '../content/types';
export default function SubjectBadge({ subject }: { subject: SubjectId }) {
  const s = getSubject(subject)!;
  return <span className="subject-badge"><i style={{ background: `var(${s.colorVar})` }} />{s.short}</span>;
}
