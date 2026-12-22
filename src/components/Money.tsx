import { brl } from '../data';
import { useApp } from '../store';

export function Money({ v, sign, cls }: { v: number; sign?: boolean; cls?: string }) {
  const { s } = useApp();
  return <span className={`money ${cls ?? ''}`}>{s.hide ? 'R$ •••••' : brl(v, sign)}</span>;
}
