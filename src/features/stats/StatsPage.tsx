import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import AccuracyBar from '../../components/AccuracyBar';
import SubjectBadge from '../../components/SubjectBadge';
import { allConcepts, allQuestions, getSubject, subjects } from '../../content';
import { failedSubjects } from '../../lib/mockExam';
import { accuracyFor, progressRatio, subjectAccuracy, unitAccuracies, weakUnits } from '../../lib/stats';
import { useProgress } from '../../store/progressStore';

const pad = (n: number) => String(n).padStart(2, '0');
function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

export default function StatsPage() {
  const records = useProgress((s) => s.progress.records);
  const mockHistory = useProgress((s) => s.progress.mockHistory);

  const overall = useMemo(() => accuracyFor(allQuestions.map((q) => q.id), records), [records]);
  const ratio = useMemo(() => progressRatio(allQuestions, records), [records]);
  const perSubject = useMemo(
    () => subjects.map((s) => ({ subject: s, acc: subjectAccuracy(s.id, allQuestions, records) })),
    [records],
  );
  const weak = useMemo(() => weakUnits(allConcepts, allQuestions, records), [records]);
  const units = useMemo(() => unitAccuracies(allConcepts, allQuestions, records), [records]);
  const history = useMemo(() => [...mockHistory].sort((a, b) => b.at - a.at), [mockHistory]);

  return (
    <section className="page two">
      <h1>통계</h1>

      <div className="pane">
        <div className="card">
          <p><strong>푼 문제 {overall.attempted} / {allQuestions.length}</strong></p>
          <AccuracyBar label="진도" rate={ratio} marks={[]} />
          <AccuracyBar label="전체 정답률" rate={overall.rate} marks={[]} />
        </div>

        <div className="card">
          <h2>과목별 정답률</h2>
          {perSubject.map(({ subject, acc }) => (
            <AccuracyBar key={subject.id} label={subject.name} rate={acc.rate} attempted={acc.attempted} />
          ))}
          <p className="muted legend">세로선: 과락 40 · 합격 60</p>
        </div>

        <div className="card">
          <h2>취약 단원 Top 3</h2>
          {weak.length === 0 ? (
            <p className="muted">2문제 이상 푼 단원 중에 틀린 문제가 있으면 보여드려요</p>
          ) : (
            <ul className="plain-list">
              {weak.map((u) => (
                <li className="row" key={u.subject + u.unit}>
                  <SubjectBadge subject={u.subject} />
                  <span>{u.unit} · {u.acc.rate === null ? '—' : Math.round(u.acc.rate * 100) + '%'} ({u.acc.correct}/{u.acc.attempted})</span>
                  <Link className="btn" to={`/quiz/run?src=unit&subject=${u.subject}&unit=${encodeURIComponent(u.unit)}`}>연습</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="pane">
        <div className="card">
          <h2>단원별 정답률</h2>
          {subjects.map((s) => {
            const list = units.filter((u) => u.subject === s.id);
            return (
              <details key={s.id}>
                <summary>{s.name}</summary>
                {list.length === 0 ? (
                  <p className="muted">준비 중이에요</p>
                ) : (
                  list.map((u) => (
                    <AccuracyBar key={u.unit} label={u.unit} rate={u.acc.rate} attempted={u.acc.attempted} marks={[]} />
                  ))
                )}
              </details>
            );
          })}
        </div>

        <div className="card">
          <h2>모의고사 기록</h2>
          {history.length === 0 ? (
            <p className="muted">아직 모의고사 기록이 없어요</p>
          ) : (
            <ul className="plain-list">
              {history.map((m) => {
                const failed = failedSubjects(m);
                return (
                  <li className="mock-row" key={m.id}>
                    <div className="row">
                      <span>{formatDate(m.at)}</span>
                      <span>· 평균 {m.average}점</span>
                      <strong className={m.passed ? 'pass-text' : 'fail-text'}>{m.passed ? '합격' : '불합격'}</strong>
                      <span className="muted">· {m.durationSec < 60 ? '1분 미만' : `${Math.round(m.durationSec / 60)}분`}</span>
                    </div>
                    {m.perSubject.length > 0 && (
                      <div className="row small mock-subjects">
                        {m.perSubject.map((p) => (
                          <span key={p.subject} className="mock-subject">
                            {getSubject(p.subject)?.short ?? p.subject} <span>{p.score.toFixed(1)}점</span>
                            {failed.includes(p.subject) && <span className="badge-bad">과락</span>}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <p className="small"><Link to="/notices">앱 정보와 공개 소스 안내</Link></p>
      </div>
    </section>
  );
}
