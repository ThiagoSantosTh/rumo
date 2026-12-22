import { useState } from 'react';
import { Download, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Money } from '../components/Money';
import { TxRow } from '../components/TxRow';
import { monthKey, addMonths, monthLabel, type Tx } from '../data';
import { fmtDay } from '../lib/dates';
import { useApp } from '../store';
import { type Nav } from '../types';

export function Transactions({ nav }: { nav: Nav }) {
  const { tx, d, toast, mk, now, sum } = useApp();
  const [month, setMonth] = useState(mk);
  const [type, setType] = useState<'all' | 'in' | 'out' | 'card'>('all');
  const [q, setQ] = useState('');
  const list = tx
    .filter(
      t =>
        monthKey(t.date) === month &&
        t.date <= (month === mk ? now : '9999') &&
        (type === 'all' || (type === 'card' ? !!t.cardId : t.type === type)) &&
        (!q || (t.desc + t.cat).toLowerCase().includes(q.toLowerCase())),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const groups = list.reduce<Record<string, Tx[]>>(
    (m, t) => ((m[t.date] = m[t.date] ?? []).push(t), m),
    {},
  );
  const inc = sum(list, 'in'),
    out = sum(list, 'out');
  const del = (t: Tx) => {
    const removed = t.inst ? tx.filter(x => x.inst?.group === t.inst!.group) : [t];
    d({ type: 'delTx', id: t.id });
    toast({
      text: t.inst ? `Compra parcelada excluída (${t.inst.n}x)` : 'Transação excluída',
      action: { label: 'Desfazer', run: () => d({ type: 'restoreTx', txs: removed }) },
    });
  };
  return (
    <div className="screen">
      <header className="top">
        <h1 className="left">Extrato</h1>
        <button className="ibtn" onClick={() => nav.go('export')} aria-label="Exportar">
          <Download size={18} />
        </button>
      </header>
      <div className="month-nav">
        <button
          onClick={() => setMonth(monthKey(addMonths(month + '-15', -1)))}
          aria-label="Mês anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <b>{monthLabel(month, true)}</b>
        <button
          disabled={month >= mk}
          onClick={() => setMonth(monthKey(addMonths(month + '-15', 1)))}
          aria-label="Próximo mês"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="sum3">
        <div>
          <small>Entradas</small>
          <Money v={inc} cls="pos" />
        </div>
        <div>
          <small>Saídas</small>
          <Money v={out} cls="neg" />
        </div>
        <div>
          <small>Resultado</small>
          <Money v={inc - out} sign cls={inc - out >= 0 ? 'pos' : 'neg'} />
        </div>
      </div>
      <label className="search">
        <Search size={16} />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Buscar por descrição ou categoria"
        />
      </label>
      <div className="chips">
        {(
          [
            ['all', 'Tudo'],
            ['in', 'Entradas'],
            ['out', 'Saídas'],
            ['card', 'Cartão'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} className={type === k ? 'on' : ''} onClick={() => setType(k)}>
            {l}
          </button>
        ))}
      </div>
      {list.length === 0 && (
        <div className="empty">
          <span>🔎</span>
          <b>Nada por aqui</b>
          <small>Tente outro filtro ou mês.</small>
        </div>
      )}
      {Object.entries(groups).map(([day, items]) => (
        <section key={day} className="day">
          <div className="day-h">
            <span>{fmtDay(day)}</span>
            <Money
              v={items.reduce((v, t) => v + (t.type === 'in' ? t.amount : -t.amount), 0)}
              sign
            />
          </div>
          <div className="list">
            {items.map(t => (
              <TxRow key={t.id} t={t} onDel={() => del(t)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
