import type { Question } from '../../content/types';
import { RichText } from '../../components/RichText';
import Stars from '../../components/Stars';
import SubjectBadge from '../../components/SubjectBadge';

const MARKS = ['①', '②', '③', '④'];

interface Props {
  question: Question;
  selected: number | null;
  checked: boolean;
  onSelect(i: number): void;
  numberLabel: string;
}

export default function QuestionView({ question, selected, checked, onSelect, numberLabel }: Props) {
  return (
    <div className="question">
      <div className="concept-meta">
        <strong>{numberLabel}</strong>
        <SubjectBadge subject={question.subject} />
        <Stars n={question.frequency} />
      </div>
      <RichText as="p" text={question.stem} />
      <div className="choices" role="group" aria-label="보기">
        {question.choices.map((c, i) => {
          const cls = ['choice', checked && i === question.answer ? 'correct' : '', checked && i === selected && i !== question.answer ? 'wrong' : '']
            .filter(Boolean).join(' ');
          return (
            <button key={i} type="button" className={cls} aria-pressed={selected === i} disabled={checked} onClick={() => onSelect(i)}>
              <span>{MARKS[i]}</span>
              <RichText text={c} />
              {checked && i === question.answer && <small className="choice-mark">✓ 정답</small>}
              {checked && i === selected && i !== question.answer && <small className="choice-mark">✗ 오답</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
