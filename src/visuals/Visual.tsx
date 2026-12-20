import { Component, type ReactNode } from 'react';
import type { VisualSpec } from '../content/types';
import { visualRegistry } from './registry';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="muted">도해를 표시할 수 없습니다.</p> : this.props.children; }
}

export function Visual({ spec, override }: { spec: VisualSpec; override?: Record<string, unknown> }) {
  const C = visualRegistry[spec.type];
  if (!C) return null;
  return <Boundary key={JSON.stringify([spec, override])}><C {...spec.props} {...override} /></Boundary>;
}
