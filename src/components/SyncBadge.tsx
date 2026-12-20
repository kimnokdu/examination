import { useProgress } from '../store/progressStore';

const LABEL = { synced: '동기화됨', syncing: '동기화 중', local: '기기에만 저장', unsaved: '저장 안 됨' } as const;

export default function SyncBadge() {
  const status = useProgress((s) => s.syncStatus);
  return <span className={`sync-badge sync-${status}`} role="status">{LABEL[status]}</span>;
}
