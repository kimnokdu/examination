import { Component, type ReactNode } from 'react';

/** 그림 하나가 잘못되거나 받지 못해도 글은 계속 읽을 수 있게 한다 */
export class FigGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="bookfig lost">
        <p>그림을 열지 못했어요.</p>
        <button type="button" className="btn" onClick={() => this.setState({ failed: false })}>다시 열기</button>
      </div>
    );
  }
}
