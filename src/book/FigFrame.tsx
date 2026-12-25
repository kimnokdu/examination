import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

/** 본문에서 이 그림을 부른 이름. 크게 보기를 주소에 적어 두어 뒤로 가기로 닫힌다 */
export const FigName = createContext('fig');

/** 기본서 그림의 틀: 제목, 크게 보기, 본문. 크게 보기는 같은 그림을 화면 가득 펼칠 뿐이라 보던 장면이 그대로다 */
export function FigFrame({ title, host, children }: { title: string; host?: RefObject<HTMLElement | null>; children: (big: boolean) => ReactNode }) {
  const name = useContext(FigName);
  const [search, setSearch] = useSearchParams();
  const here = useLocation();
  const go = useNavigate();
  const big = search.get('big') === name;
  const own = useRef<HTMLElement>(null);
  const ref = host ?? own;

  const open = () => setSearch((s) => { s.set('big', name); return s; }, { state: { stay: true } });
  const close = () => {
    if ((here.state as { stay?: boolean } | null)?.stay) go(-1);
    else setSearch((s) => { s.delete('big'); return s; }, { replace: true, state: { stay: true } });
  };
  const shut = useRef(close);
  shut.current = close;
  useEffect(() => {
    if (!big) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') shut.current(); };
    document.addEventListener('keydown', esc);
    const root = document.documentElement;
    const old = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); root.style.overflow = old; };
  }, [big]);

  // 넓은 화면에서 그림이 글 옆에 붙어 있을 때, 화면보다 긴 그림은 아래쪽까지 보인 뒤에 멈춘다
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => el.style.setProperty('--fig-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return (
    <figure ref={ref} className={big ? 'bookfig full' : 'bookfig'}>
      <figcaption>
        <span>{title}</span>
        <button type="button" onClick={big ? close : open}>{big ? '닫기' : '크게 보기'}</button>
      </figcaption>
      {children(big)}
    </figure>
  );
}
