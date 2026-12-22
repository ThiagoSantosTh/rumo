// Modelo e dados de demonstração do Rumo — tudo calculado a partir das transações
export type Profile = 'pessoal' | 'empresa';
export type TxType = 'in' | 'out';
export type Account = {
  id: string;
  profile: Profile;
  name: string;
  kind: 'corrente' | 'poupanca' | 'carteira' | 'pj';
  initial: number;
  color: string;
};
export type Card = {
  id: string;
  profile: Profile;
  name: string;
  last4: string;
  limit: number;
  closeDay: number;
  dueDay: number;
  color: [string, string];
};
export type Tx = {
  id: string;
  profile: Profile;
  type: TxType;
  amount: number;
  cat: string;
  desc: string;
  date: string;
  accountId?: string;
  cardId?: string;
  inst?: { n: number; i: number; group: string };
  recurring?: boolean;
};
export type Goal = {
  id: string;
  profile: Profile;
  name: string;
  emoji: string;
  target: number;
  saved: number;
  deadline: string;
  color: string;
};
export type Budget = Record<string, number>; // por categoria (mês)

export const CATS: Record<string, { color: string; emoji: string; type: TxType }> = {
  Salário: { color: '#12A150', emoji: '💼', type: 'in' },
  Freelas: { color: '#0EA5A4', emoji: '🧑‍💻', type: 'in' },
  Vendas: { color: '#16A34A', emoji: '🛍️', type: 'in' },
  Rendimentos: { color: '#65A30D', emoji: '📈', type: 'in' },
  Moradia: { color: '#0E7C66', emoji: '🏠', type: 'out' },
  Mercado: { color: '#F59E0B', emoji: '🛒', type: 'out' },
  Transporte: { color: '#6366F1', emoji: '🚗', type: 'out' },
  Lazer: { color: '#EC4899', emoji: '🎬', type: 'out' },
  Saúde: { color: '#EF4444', emoji: '💊', type: 'out' },
  Assinaturas: { color: '#8B5CF6', emoji: '📺', type: 'out' },
  Educação: { color: '#0EA5E9', emoji: '📚', type: 'out' },
  Restaurantes: { color: '#F97316', emoji: '🍽️', type: 'out' },
  Fornecedores: { color: '#A16207', emoji: '📦', type: 'out' },
  Impostos: { color: '#DC2626', emoji: '🧾', type: 'out' },
  Marketing: { color: '#DB2777', emoji: '📣', type: 'out' },
  Ferramentas: { color: '#7C3AED', emoji: '🛠️', type: 'out' },
};

export const ACCOUNTS: Account[] = [
  {
    id: 'a1',
    profile: 'pessoal',
    name: 'Conta corrente',
    kind: 'corrente',
    initial: 3200,
    color: '#0E7C66',
  },
  {
    id: 'a2',
    profile: 'pessoal',
    name: 'Reserva',
    kind: 'poupanca',
    initial: 8400,
    color: '#65A30D',
  },
  {
    id: 'a3',
    profile: 'pessoal',
    name: 'Carteira',
    kind: 'carteira',
    initial: 180,
    color: '#F59E0B',
  },
  { id: 'a4', profile: 'empresa', name: 'Conta PJ', kind: 'pj', initial: 12500, color: '#0B3B33' },
];
export const CARDS: Card[] = [
  {
    id: 'c1',
    profile: 'pessoal',
    name: 'Cartão Platinum',
    last4: '4821',
    limit: 6000,
    closeDay: 3,
    dueDay: 10,
    color: ['#0B3B33', '#0E7C66'],
  },
  {
    id: 'c2',
    profile: 'pessoal',
    name: 'Cartão Digital',
    last4: '7710',
    limit: 2500,
    closeDay: 20,
    dueDay: 27,
    color: ['#3F3D56', '#6D6A8A'],
  },
  {
    id: 'c3',
    profile: 'empresa',
    name: 'Cartão PJ',
    last4: '0932',
    limit: 15000,
    closeDay: 25,
    dueDay: 5,
    color: ['#1F2937', '#475569'],
  },
];

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
export const monthKey = (s: string | Date) =>
  typeof s === 'string' ? s.slice(0, 7) : iso(s).slice(0, 7);
export const addMonths = (s: string, n: number) => {
  const d = parse(s);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return iso(d);
};
let uid = 1000;
export const nid = (p = 'id') => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;

function dateIn(monthsAgo: number, day: number) {
  const t = today();
  const d = new Date(t.getFullYear(), t.getMonth() - monthsAgo, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  if (monthsAgo === 0 && d > t) d.setDate(Math.max(1, t.getDate() - (day % 5)));
  return iso(d);
}

// pseudo-aleatório estável
let seed = 7;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const vary = (v: number, pct = 0.12) => Math.round(v * (1 + (rnd() - 0.5) * 2 * pct) * 100) / 100;

export function seedTx(): Tx[] {
  seed = 7;
  const out: Tx[] = [];
  const add = (t: Omit<Tx, 'id'>) => out.push({ ...t, id: nid('t') });
  for (let m = 5; m >= 0; m--) {
    // pessoal
    add({
      profile: 'pessoal',
      type: 'in',
      amount: 7800,
      cat: 'Salário',
      desc: 'Salário',
      date: dateIn(m, 5),
      accountId: 'a1',
      recurring: true,
    });
    if (m % 2 === 0 || m === 0)
      add({
        profile: 'pessoal',
        type: 'in',
        amount: vary(1800, 0.3),
        cat: 'Freelas',
        desc: 'Projeto de UI freelance',
        date: dateIn(m, 18),
        accountId: 'a1',
      });
    add({
      profile: 'pessoal',
      type: 'in',
      amount: vary(62, 0.2),
      cat: 'Rendimentos',
      desc: 'Rendimento da reserva',
      date: dateIn(m, 28),
      accountId: 'a2',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: 2200,
      cat: 'Moradia',
      desc: 'Aluguel',
      date: dateIn(m, 6),
      accountId: 'a1',
      recurring: true,
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(240),
      cat: 'Moradia',
      desc: 'Energia e internet',
      date: dateIn(m, 12),
      accountId: 'a1',
      recurring: true,
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(620),
      cat: 'Mercado',
      desc: 'Atacadão',
      date: dateIn(m, 8),
      cardId: 'c1',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(380),
      cat: 'Mercado',
      desc: 'Feira e hortifrúti',
      date: dateIn(m, 21),
      accountId: 'a1',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(310),
      cat: 'Transporte',
      desc: 'Combustível',
      date: dateIn(m, 9),
      cardId: 'c1',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(96),
      cat: 'Transporte',
      desc: 'Apps de corrida',
      date: dateIn(m, 16),
      cardId: 'c2',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(260, 0.4),
      cat: 'Restaurantes',
      desc: 'Restaurantes e delivery',
      date: dateIn(m, 14),
      cardId: 'c1',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: vary(180, 0.5),
      cat: 'Lazer',
      desc: 'Cinema e passeios',
      date: dateIn(m, 23),
      cardId: 'c2',
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: 89.7,
      cat: 'Assinaturas',
      desc: 'Streaming e música',
      date: dateIn(m, 2),
      cardId: 'c1',
      recurring: true,
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: 129.9,
      cat: 'Saúde',
      desc: 'Academia',
      date: dateIn(m, 3),
      accountId: 'a1',
      recurring: true,
    });
    add({
      profile: 'pessoal',
      type: 'out',
      amount: 400,
      cat: 'Educação',
      desc: 'Curso de UX',
      date: dateIn(m, 10),
      accountId: 'a1',
      recurring: true,
    });
    // empresa
    add({
      profile: 'empresa',
      type: 'in',
      amount: vary(14200, 0.18),
      cat: 'Vendas',
      desc: 'Recebimentos de clientes',
      date: dateIn(m, 10),
      accountId: 'a4',
    });
    add({
      profile: 'empresa',
      type: 'in',
      amount: vary(5200, 0.25),
      cat: 'Vendas',
      desc: 'Projeto avulso',
      date: dateIn(m, 22),
      accountId: 'a4',
    });
    add({
      profile: 'empresa',
      type: 'out',
      amount: vary(4100, 0.15),
      cat: 'Fornecedores',
      desc: 'Fornecedores',
      date: dateIn(m, 12),
      accountId: 'a4',
    });
    add({
      profile: 'empresa',
      type: 'out',
      amount: vary(2300, 0.1),
      cat: 'Impostos',
      desc: 'DAS Simples Nacional',
      date: dateIn(m, 20),
      accountId: 'a4',
      recurring: true,
    });
    add({
      profile: 'empresa',
      type: 'out',
      amount: vary(900, 0.3),
      cat: 'Marketing',
      desc: 'Anúncios',
      date: dateIn(m, 15),
      cardId: 'c3',
    });
    add({
      profile: 'empresa',
      type: 'out',
      amount: 480,
      cat: 'Ferramentas',
      desc: 'Softwares e nuvem',
      date: dateIn(m, 4),
      cardId: 'c3',
      recurring: true,
    });
  }
  // compra parcelada (notebook) — 10x
  const g = 'g1';
  const start = dateIn(2, 11);
  for (let i = 0; i < 10; i++)
    out.push({
      id: nid('t'),
      profile: 'pessoal',
      type: 'out',
      amount: 459.9,
      cat: 'Educação',
      desc: 'Notebook',
      date: addMonths(start, i),
      cardId: 'c1',
      inst: { n: 10, i: i + 1, group: g },
    });
  return out;
}
export const GOALS: Goal[] = [
  {
    id: 'g1',
    profile: 'pessoal',
    name: 'Reserva de emergência',
    emoji: '🛟',
    target: 30000,
    saved: 8400,
    deadline: addMonths(iso(today()), 14),
    color: '#0E7C66',
  },
  {
    id: 'g2',
    profile: 'pessoal',
    name: 'Viagem para o Chile',
    emoji: '✈️',
    target: 9000,
    saved: 3150,
    deadline: addMonths(iso(today()), 8),
    color: '#6366F1',
  },
  {
    id: 'g3',
    profile: 'pessoal',
    name: 'Trocar de notebook',
    emoji: '💻',
    target: 7000,
    saved: 6100,
    deadline: addMonths(iso(today()), 3),
    color: '#F59E0B',
  },
  {
    id: 'g4',
    profile: 'empresa',
    name: 'Capital de giro (3 meses)',
    emoji: '🏦',
    target: 45000,
    saved: 21000,
    deadline: addMonths(iso(today()), 10),
    color: '#0B3B33',
  },
];
export const BUDGETS: Record<Profile, Budget> = {
  pessoal: {
    Moradia: 2500,
    Mercado: 1100,
    Transporte: 450,
    Restaurantes: 300,
    Lazer: 250,
    Assinaturas: 100,
    Saúde: 200,
    Educação: 900,
  },
  empresa: { Fornecedores: 4500, Impostos: 2500, Marketing: 1000, Ferramentas: 500 },
};

export const brl = (n: number, sign = false) =>
  (sign && n > 0 ? '+' : '') + n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const brlShort = (n: number) =>
  Math.abs(n) >= 1000
    ? `R$ ${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
    : brl(n);
export const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];
export const monthLabel = (key: string, long = false) => {
  const [y, m] = key.split('-').map(Number);
  const n = new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  return long ? n[0].toUpperCase() + n.slice(1) + ' ' + y : MONTHS[m - 1];
};
