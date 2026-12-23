import { useEffect, useState } from 'react';

/** 지금 시각. 화면이 다시 보일 때마다 새로 읽어서, 앱을 켜 둔 채 날이 바뀌어도 복습 목록과 D-day 가 맞는다. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') setNow(Date.now()); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  return now;
}
