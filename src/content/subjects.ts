import type { Subject, SubjectId } from './types';

export const subjects: Subject[] = [
  { id: 'em', name: '전기자기학', short: '자기학', colorVar: '--em' },
  { id: 'pw', name: '전력공학', short: '전력', colorVar: '--pw' },
  { id: 'mc', name: '전기기기', short: '기기', colorVar: '--mc' },
  { id: 'cc', name: '회로이론 및 제어공학', short: '회로·제어', colorVar: '--cc' },
  { id: 'kec', name: '전기설비기술기준', short: '기술기준', colorVar: '--kec', note: '2026년 1월 5일 시행 KEC 원문과 대조한 값이에요. 시험 전에 이후 개정이 있는지 확인하세요.' },
];
export const SUBJECT_ORDER: SubjectId[] = subjects.map((s) => s.id);
export function getSubject(id: string): Subject | undefined {
  return subjects.find((s) => s.id === id);
}
