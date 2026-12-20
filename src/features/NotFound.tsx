import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <section className="page">
      <h1>페이지를 찾을 수 없어요</h1>
      <p><Link to="/subjects">과목 목록으로 가기</Link></p>
    </section>
  );
}
