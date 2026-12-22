import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react';
import {
  ACCOUNTS,
  BUDGETS,
  CARDS,
  GOALS,
  iso,
  monthKey,
  nid,
  seedTx,
  today,
  addMonths,
  type Budget,
  type Goal,
  type Profile,
  type Tx,
} from './data';

type State = {
  profile: Profile;
  tx: Tx[];
  goals: Goal[];
  budgets: Record<Profile, Budget>;
  hide: boolean;
};
type A =
  | { type: 'profile'; p: Profile }
  | { type: 'addTx'; txs: Tx[] }
  | { type: 'delTx'; id: string }
  | { type: 'restoreTx'; txs: Tx[] }
  | { type: 'budget'; cat: string; v: number }
  | { type: 'goal'; goal: Goal }
  | { type: 'contribute'; id: string; v: number }
  | { type: 'hide' }
  | { type: 'reset' };
const KEY = 'rumo-demo-v1';
const init = (): State => {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return JSON.parse(s);
  } catch {
    /* */
  }
  return { profile: 'pessoal', tx: seedTx(), goals: GOALS, budgets: BUDGETS, hide: false };
};
function reducer(s: State, a: A): State {
  switch (a.type) {
    case 'profile':
      return { ...s, profile: a.p };
    case 'addTx':
      return { ...s, tx: [...a.txs, ...s.tx] };
    case 'delTx': {
      const t = s.tx.find(x => x.id === a.id);
      const g = t?.inst?.group;
      return { ...s, tx: s.tx.filter(x => (g ? x.inst?.group !== g : x.id !== a.id)) };
    }
    case 'restoreTx':
      return { ...s, tx: [...a.txs, ...s.tx] };
    case 'budget':
      return {
        ...s,
        budgets: { ...s.budgets, [s.profile]: { ...s.budgets[s.profile], [a.cat]: a.v } },
      };
    case 'goal':
      return {
        ...s,
        goals: s.goals.some(g => g.id === a.goal.id)
          ? s.goals.map(g => (g.id === a.goal.id ? a.goal : g))
          : [...s.goals, a.goal],
      };
    case 'contribute':
      return {
        ...s,
        goals: s.goals.map(g =>
          g.id === a.id ? { ...g, saved: Math.min(g.target, g.saved + a.v) } : g,
        ),
      };
    case 'hide':
      return { ...s, hide: !s.hide };
    case 'reset':
      return { profile: 'pessoal', tx: seedTx(), goals: GOALS, budgets: BUDGETS, hide: false };
  }
}

export type Toast = {
  id: string;
  text: string;
  tone?: 'ok' | 'warn';
  action?: { label: string; run: () => void };
};
const Ctx = createContext<ReturnType<typeof useValue>>(null as never);
export const useApp = () => useContext(Ctx);

function useValue() {
  const [s, d] = useReducer(reducer, undefined, init);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* */
    }
  }, [s]);
  const toast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = nid('k');
    setToasts(x => [...x.slice(-1), { ...t, id }]);
    setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), t.action ? 5000 : 3000);
  }, []);
  const now = iso(today());
  const mk = monthKey(now);
  const accounts = ACCOUNTS.filter(a => a.profile === s.profile);
  const cards = CARDS.filter(c => c.profile === s.profile);
  const tx = useMemo(() => s.tx.filter(t => t.profile === s.profile), [s.tx, s.profile]);
  const past = useMemo(() => tx.filter(t => t.date <= now), [tx, now]);

  const accBalance = useCallback(
    (id: string) => {
      const a = ACCOUNTS.find(x => x.id === id)!;
      return past
        .filter(t => t.accountId === id)
        .reduce((v, t) => v + (t.type === 'in' ? t.amount : -t.amount), a.initial);
    },
    [past],
  );
  // fatura atual do cartão: compras entre o último fechamento e o próximo
  const cardInvoice = useCallback(
    (id: string) => {
      const c = CARDS.find(x => x.id === id)!;
      const t0 = today();
      const close = new Date(t0.getFullYear(), t0.getMonth(), c.closeDay);
      if (t0.getDate() >= c.closeDay) close.setMonth(close.getMonth() + 1);
      const prevClose = new Date(close);
      prevClose.setMonth(prevClose.getMonth() - 1);
      const items = tx.filter(
        t => t.cardId === id && t.date >= iso(prevClose) && t.date < iso(close),
      );
      const total = items.reduce((v, t) => v + t.amount, 0);
      const used = tx
        .filter(t => t.cardId === id && t.date >= iso(prevClose))
        .reduce((v, t) => v + t.amount, 0); // inclui parcelas futuras
      const due = new Date(close);
      due.setDate(c.dueDay);
      if (c.dueDay <= c.closeDay) due.setMonth(due.getMonth() + 1);
      return { total, used: Math.min(used, c.limit), items, close: iso(close), due: iso(due) };
    },
    [tx],
  );
  const balance = accounts.reduce((v, a) => v + accBalance(a.id), 0);
  const monthTx = (key: string) =>
    tx.filter(t => monthKey(t.date) === key && t.date <= (key === mk ? now : '9999'));
  const sum = (list: Tx[], type: 'in' | 'out') =>
    list.filter(t => t.type === type).reduce((v, t) => v + t.amount, 0);
  const flow = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const key = monthKey(addMonths(now, i - 5));
        const l = tx.filter(t => monthKey(t.date) === key && t.date <= now);
        return { key, inc: sum(l, 'in'), out: sum(l, 'out') };
      }),
    [tx, now],
  );
  return {
    s,
    d,
    toasts,
    toast,
    accounts,
    cards,
    tx,
    past,
    accBalance,
    cardInvoice,
    balance,
    monthTx,
    sum,
    flow,
    mk,
    now,
  };
}
export function AppProvider({ children }: { children: ReactNode }) {
  const v = useValue();
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
