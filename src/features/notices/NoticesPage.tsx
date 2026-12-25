import { useEffect, useState } from 'react';

export default function NoticesPage() {
  // 글이 길어 이 화면을 열 때만 불러온다
  const [text, setText] = useState<{ body: string } | 'fail'>();
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let on = true;
    import('../../notices.txt?raw').then((m) => { if (on) setText({ body: m.default }); }, () => { if (on) setText('fail'); });
    return () => { on = false; };
  }, [tries]);
  return (
    <section className="page">
      <h1>앱 정보와 공개 소스 안내</h1>
      <div className="card">
        <p>문제와 그림은 이 앱을 위해 새로 만들었어요.</p>
        <p>기술기준은 2026-01-05 시행 한국전기설비규정(공고 제2025-227호)을 따라요.</p>
      </div>

      <h2>공개 소스의 사용 조건</h2>
      <p className="muted">이 앱에 함께 들어 있는 공개 소스예요. 사용 조건은 원문 그대로 보여 드려요.</p>
      {text === undefined && <p className="muted">불러오는 중이에요</p>}
      {text === 'fail' && (
        <div className="card">
          <p role="alert">글을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>
          <button type="button" className="btn" onClick={() => { setText(undefined); setTries(tries + 1); }}>다시 시도</button>
        </div>
      )}
      {typeof text === 'object' && <pre className="notices">{text.body}</pre>}
    </section>
  );
}
