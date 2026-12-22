import { today, parse, monthKey, addMonths, type Tx } from '../data';

export const daysLeft = () => {
  const t = today();
  return new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate() - t.getDate() + 1;
};

export const pctChange = (a: number, b: number) => (b ? (a - b) / b : 0);

export const fmtDay = (s: string) => {
  const d = parse(s),
    t = today();
  const diff = Math.round((t.getTime() - d.getTime()) / 864e5);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Ontem';
  return d
    .toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'short' })
    .replace('.', '');
};

export function avgCat(tx: Tx[], cat: string, now: string) {
  let s = 0;
  for (let i = 1; i <= 3; i++) {
    const k = monthKey(addMonths(now, -i));
    s += tx
      .filter(t => t.cat === cat && t.type === 'out' && monthKey(t.date) === k)
      .reduce((v, t) => v + t.amount, 0);
  }
  return s / 3;
}

export const monthsBetween = (a: string, b: string) => {
  const x = parse(a),
    y = parse(b);
  return Math.max(1, (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth());
};
