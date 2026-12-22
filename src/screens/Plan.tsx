import { useState } from 'react';
import { Bar } from '../components/Bar';
import { CatIcon } from '../components/CatIcon';
import { Money } from '../components/Money';
import { Ring } from '../components/Ring';
import { Sheet } from '../components/Sheet';
import { monthKey, addMonths, parse, today, monthLabel, brl, CATS } from '../data';
import { daysLeft, avgCat } from '../lib/dates';
import { useApp } from '../store';
import { type Nav } from '../types';

export function Plan({ nav }: { nav: Nav }) {
  const { s, d, monthTx, sum, mk, balance, tx, now, toast } = useApp();
  const [edit, setEdit] = useState<string | null>(null);
  const [val, setVal] = useState(0);
  const cur = monthTx(mk);
  const budget = s.budgets[s.profile];
  const spent = (c: string) =>
    cur.filter(t => t.type === 'out' && t.cat === c).reduce((v, t) => v + t.amount, 0);
  const totalB = Object.values(budget).reduce((a, b) => a + b, 0);
  const totalS = sum(cur, 'out');
  const perDay = Math.max(0, (totalB - totalS) / daysLeft());
  // previsão: saldo + lançamentos futuros já conhecidos deste mês + receitas fixas ainda não caídas
  const future = tx.filter(t => monthKey(t.date) === mk && t.date > now);
  const prevMonth = monthKey(addMonths(now, -1));
  const recurringIn = tx
    .filter(
      t =>
        t.recurring &&
        t.type === 'in' &&
        monthKey(t.date) === prevMonth &&
        parse(t.date).getDate() > today().getDate(),
    )
    .reduce((v, t) => v + t.amount, 0);
  const recurringOut = tx
    .filter(
      t =>
        t.recurring &&
        t.type === 'out' &&
        monthKey(t.date) === prevMonth &&
        parse(t.date).getDate() > today().getDate(),
    )
    .reduce((v, t) => v + t.amount, 0);
  const forecast =
    balance +
    recurringIn -
    recurringOut +
    future.reduce((v, t) => v + (t.type === 'in' ? t.amount : -t.amount), 0);
  const cats = Object.keys(budget).sort((a, b) => spent(b) / budget[b] - spent(a) / budget[a]);
  const over = cats.filter(c => spent(c) > budget[c]);
  return (
    <div className="screen">
      <header className="top">
        <h1 className="left">Planejamento</h1>
        <span className="month-pill">{monthLabel(mk, true)}</span>
      </header>
      <section className="plan-hero card">
        <Ring
          v={totalS / totalB}
          size={112}
          stroke={11}
          color={totalS > totalB ? 'var(--neg)' : 'var(--primary)'}
        >
          <b>{Math.round((totalS / totalB) * 100)}%</b>
          <small>usado</small>
        </Ring>
        <div className="plan-txt">
          <small>Gasto de</small>
          <b>
            <Money v={totalS} />
          </b>
          <small>
            de <Money v={totalB} /> planejados
          </small>
          <span className="pd">
            Disponível por dia: <Money v={perDay} />
          </span>
        </div>
      </section>
      <section className="forecast card">
        <div>
          <small>Previsão de saldo no fim do mês</small>
          <Money v={forecast} cls="fc-v" />
        </div>
        <p>Saldo atual + receitas e contas fixas que ainda vão cair este mês.</p>
      </section>
      {over.length > 0 && (
        <div className="alert">
          ⚠️{' '}
          {over.length === 1
            ? `${over[0]} passou do limite`
            : `${over.length} categorias passaram do limite`}
          . Ajuste o plano ou reduza gastos.
        </div>
      )}
      <section className="block">
        <div className="block-h">
          <b>Limites por categoria</b>
          <small className="muted">toque para ajustar</small>
        </div>
        <div className="list">
          {cats.map(c => {
            const sp = spent(c),
              b = budget[c],
              r = sp / b;
            return (
              <button
                key={c}
                className="budget"
                onClick={() => {
                  setEdit(c);
                  setVal(b);
                }}
              >
                <CatIcon cat={c} size={38} />
                <div className="bd-m">
                  <div className="bd-t">
                    <b>{c}</b>
                    <span className={r > 1 ? 'neg' : ''}>
                      <Money v={sp} /> <small>/ {brl(b)}</small>
                    </span>
                  </div>
                  <Bar v={r} color={CATS[c]?.color} over={r > 1} />
                  <small className="muted">
                    {r > 1 ? `${brl(sp - b)} acima do limite` : `Restam ${brl(b - sp)}`}
                  </small>
                </div>
              </button>
            );
          })}
        </div>
      </section>
      {edit && (
        <Sheet
          title={`Limite de ${edit}`}
          onClose={() => setEdit(null)}
          footer={
            <button
              className="btn primary full"
              onClick={() => {
                d({ type: 'budget', cat: edit, v: val });
                toast({ text: `Limite de ${edit} atualizado`, tone: 'ok' });
                setEdit(null);
              }}
            >
              Salvar limite
            </button>
          }
        >
          <div className="big-input">
            <small>Limite mensal</small>
            <b>{brl(val)}</b>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(3000, val * 2)}
            step={10}
            value={val}
            onChange={e => setVal(Number(e.target.value))}
            className="range"
            aria-label="Limite"
          />
          <div className="chips">
            {[-100, -50, 50, 100].map(v => (
              <button key={v} onClick={() => setVal(x => Math.max(0, x + v))}>
                {v > 0 ? '+' : ''}
                {v}
              </button>
            ))}
          </div>
          <p className="muted small">
            Gasto até agora: {brl(spent(edit))}. Média dos últimos meses:{' '}
            {brl(avgCat(tx, edit, now))}.
          </p>
        </Sheet>
      )}
    </div>
  );
}
