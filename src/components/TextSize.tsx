import { useEffect, useRef, useState } from 'react';
import { TEXT_SIZES, applyTextSize, keepPlace, loadTextSize, saveTextSize } from '../lib/textSize';
import { getStorage } from '../store/localBackend';

/** 머리줄의 "가" 단추. 누르면 글자를 줄이고 늘리는 칸이 열린다. */
export default function TextSize() {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(() => loadTextSize(getStorage()));
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); opener.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const pick = (to: number) => {
    if (!TEXT_SIZES[to]) return;
    setAt(to);
    keepPlace(() => applyTextSize(to));
    saveTextSize(getStorage(), to);
  };

  return (
    <div className="text-size" ref={box}>
      <button ref={opener} type="button" className="text-size-open" aria-label="글자 크기" aria-expanded={open} onClick={() => setOpen(!open)}>가</button>
      {open && (
        <div className="text-size-panel" role="group" aria-label="글자 크기 바꾸기">
          {/* 끝에 닿아도 초점을 잃지 않게 disabled 대신 aria-disabled 를 쓴다 */}
          <button type="button" aria-label="글자 작게" aria-disabled={at === 0} onClick={() => pick(at - 1)}>가−</button>
          <output>{TEXT_SIZES[at].label}</output>
          <button type="button" aria-label="글자 크게" aria-disabled={at === TEXT_SIZES.length - 1} onClick={() => pick(at + 1)}>가+</button>
        </div>
      )}
    </div>
  );
}
