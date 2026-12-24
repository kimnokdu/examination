import indexHtml from '../../../index.html?raw';
import { describe, it, expect } from 'vitest';
import { allConcepts, allQuestions, conceptsBySubject, getConcept, questionsByConcept, questionsBySubject, subjects } from '../index';
import { extractMath, parseRich } from '../../components/parseRich';
import { renderTex } from '../../components/Tex';
import type { Concept, Question } from '../types';
import { visualRegistry } from '../../visuals/registry';

function texOfConcept(c: Concept) {
  const inline = [...c.summary, ...c.points, ...c.traps, ...(c.tables ?? []).flatMap((t) => [...t.headers, ...t.rows.flat()])]
    .flatMap(extractMath);
  return [...inline, ...c.formulas.map((f) => ({ tex: f.tex, display: true }))];
}
function texOfQuestion(q: Question) {
  return [q.stem, ...q.choices, ...q.steps.map((s) => s.text), q.tip ?? ''].flatMap(extractMath);
}

describe('콘텐츠 무결성', () => {
  it('ID가 고유하다', () => {
    const ids = [...allConcepts.map((c) => c.id), ...allQuestions.map((q) => q.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('도해 타입이 등록되어 있다', () => {
    const specs = [...allConcepts.flatMap((c) => [c.visual, ...(c.moreVisuals ?? []).map((v) => v.spec)].map((v) => [c.id, v] as const)), ...allQuestions.map((q) => [q.id, q.visual] as const)];
    for (const [id, v] of specs) if (v) expect(visualRegistry[v.type], `${id}: ${v.type}`).toBeDefined();
  });

  it('과목 ID가 유효하다', () => {
    const valid = new Set(subjects.map((s) => s.id));
    for (const x of [...allConcepts, ...allQuestions]) expect(valid.has(x.subject), x.id).toBe(true);
  });

  it('문항: 보기 4개 서로 다름, 정답 범위, 단계 1개 이상, 연결 개념 존재·같은 과목', () => {
    for (const q of allQuestions) {
      expect(new Set(q.choices).size, q.id).toBe(4);
      expect([0, 1, 2, 3], q.id).toContain(q.answer);
      expect(q.steps.length, q.id).toBeGreaterThan(0);
      expect(q.conceptIds.length, q.id).toBeGreaterThan(0);
      for (const cid of q.conceptIds) {
        const c = getConcept(cid);
        expect(c, `${q.id} → ${cid}`).toBeDefined();
        expect(c!.subject, q.id).toBe(q.subject);
      }
    }
  });

  it('개념마다 문제가 1개 이상', () => {
    for (const c of allConcepts) expect(questionsByConcept(c.id).length, c.id).toBeGreaterThan(0);
  });

  it('개념: 요약 2~6줄, 표의 각 행은 헤더 수와 같은 칸', () => {
    for (const c of allConcepts) {
      expect(c.summary.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.summary.length, c.id).toBeLessThanOrEqual(6);
      for (const t of c.tables ?? []) for (const r of t.rows) expect(r.length, `${c.id}/${t.title}`).toBe(t.headers.length);
    }
  });

  it('모든 수식이 KaTeX로 렌더된다', () => {
    const failures: string[] = [];
    const check = (owner: string, list: { tex: string; display: boolean }[]) => {
      for (const { tex, display } of list) {
        try { renderTex(tex, display, true); } catch (e) { failures.push(`${owner}: ${tex} → ${(e as Error).message}`); }
      }
    };
    allConcepts.forEach((c) => check(c.id, texOfConcept(c)));
    allQuestions.forEach((q) => check(q.id, texOfQuestion(q)));
    expect(failures).toEqual([]);
  });

  it('과목마다 개념 6개 이상·문항 12개 이상', () => {
    for (const s of subjects) {
      expect(conceptsBySubject(s.id).length, s.id).toBeGreaterThanOrEqual(6);
      expect(questionsBySubject(s.id).length, s.id).toBeGreaterThanOrEqual(12);
    }
  });

  it('과목 안에서 정답 번호가 한쪽으로 쏠리지 않는다(각 번호 비율 ≤ 50%)', () => {
    for (const s of subjects) {
      const qs = questionsBySubject(s.id);
      for (const k of [0, 1, 2, 3]) expect(qs.filter((q) => q.answer === k).length / qs.length, `${s.id} ${k}`).toBeLessThanOrEqual(0.5);
    }
  });

  it('개념마다 첫 문항의 정답 번호도 한쪽으로 쏠리지 않는다', () => {
    for (const s of subjects) {
      const first = conceptsBySubject(s.id).map((c) => questionsBySubject(s.id).find((q) => q.conceptIds[0] === c.id)?.answer);
      for (const k of [0, 1, 2, 3]) expect(first.filter((a) => a === k).length / first.length, `${s.id} ${k}`).toBeLessThanOrEqual(0.5);
    }
  });

  it('index.html 의 소개에 적힌 개수가 실제와 같다', () => {
    expect(indexHtml).toContain(`개념 ${allConcepts.length}개`);
    expect(indexHtml).toContain(`${allQuestions.length}문항`);
  });

  it('정답 번호가 주기적으로 반복되지 않는다', () => {
    for (const s of subjects) {
      const seq = questionsBySubject(s.id).map((q) => q.answer);
      for (const p of [2, 3, 4]) {
        const len = Math.max(6, p * 2); // 적어도 두 주기를 본다
        for (let i = 0; i + len <= seq.length; i++) {
          const w = seq.slice(i, i + len);
          expect(w.every((v, j) => j < p || v === w[j - p]), `${s.id} ${i + 1}번째 문항부터 주기 ${p}`).toBe(false);
        }
      }
    }
  });

  it('서식 기호($ 수식, ** 강조)의 짝이 맞는다', () => {
    const texts: [string, string][] = [
      ...allConcepts.flatMap((c) =>
        [c.title, ...c.summary, ...c.points, ...c.traps, ...c.formulas.map((f) => f.label), ...(c.tables ?? []).flatMap((t) => [t.title, ...t.headers, ...t.rows.flat()])]
          .map((t): [string, string] => [c.id, t])),
      ...allQuestions.flatMap((q) => [q.stem, ...q.choices, ...q.steps.map((s) => s.text), q.tip ?? ''].map((t): [string, string] => [q.id, t])),
    ];
    for (const [id, t] of texts) {
      for (const seg of parseRich(t)) if (seg.kind !== 'math') expect(seg.value, id).not.toMatch(/\$|\*\*/);
    }
  });
});
