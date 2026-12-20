import { useEffect, useState } from 'react';
export function useSyncedState<T>(value: T): [T, (v: T) => void] {
  const [s, setS] = useState(value);
  useEffect(() => setS(value), [value]);
  return [s, setS];
}
