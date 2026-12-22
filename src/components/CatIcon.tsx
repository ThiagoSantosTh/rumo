import { CATS } from '../data';

export function CatIcon({ cat, size = 40 }: { cat: string; size?: number }) {
  const c = CATS[cat] ?? { color: '#64748B', emoji: '💸' };
  return (
    <span
      className="caticon"
      style={{ width: size, height: size, background: c.color + '1c', fontSize: size * 0.45 }}
    >
      {c.emoji}
    </span>
  );
}
