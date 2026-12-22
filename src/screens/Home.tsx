import {
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  FileText,
  Sparkles,
  Wallet,
  PieChart,
} from 'lucide-react';
import { Bar } from '../components/Bar';
import { Header } from '../components/Header';
import { Money } from '../components/Money';
import { Seg } from '../components/Seg';
import { TxRow } from '../components/TxRow';
import { monthKey, addMonths, iso, today, parse, brl, brlShort, type Tx } from '../data';
import { pctChange, daysLeft } from '../lib/dates';
import { useApp } from '../store';
import { type Nav } from '../types';

export function Home({ nav }: { nav: Nav }) {
  const { s, d, balance, monthTx, sum, mk, cards, cardInvoice, past, flow } = useApp();
  const cur = monthTx(mk),
    prev = monthTx(monthKey(addMonths(iso(today()), -1)));
  const inc = sum(cur, 'in'),
    out = sum(cur, 'out');
  // comparação justa: mesmo período do mês anterior
  const dayN = today().getDate();
  const prevSame = prev.filter(t => parse(t.date).getDate() <= dayN);
  const outChange = pctChange(out, sum(prevSame, 'out'));
  const budget = Object.values(s.budgets[s.profile]).reduce((a, b) => a + b, 0);
  const perDay = Math.max(0, (budget - out) / daysLeft());
  const byCat = (list: Tx[]) =>
    list
      .filter(t => t.type === 'out')
      .reduce<Record<string, number>>((m, t) => ((m[t.cat] = (m[t.cat] ?? 0) + t.amount), m), {});
  const cc = byCat(cur),
    pc = byCat(prevSame);
  const best = Object.keys(pc)
    .map(k => ({ k, d: (cc[k] ?? 0) - pc[k] }))
    .sort((a, b) => a.d - b.d)[0];
  const net = flow.map(f => f.inc - f.out);
  const avgNet = net.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
  const recent = [...past].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    <div className="screen">
      <Header nav={nav} />
      <Seg
        value={s.profile}
        onChange={p => d({ type: 'profile', p })}
        options={[
          { id: 'pessoal', label: 'Pessoal' },
          { id: 'empresa', label: 'Minha empresa' },
        ]}
      />
      <section className="hero">
        <div className="hero-top">
          <span>Saldo em contas</span>
          <button className="hero-link" onClick={() => nav.go('cards')}>
            Contas e cartões <ChevronRight size={14} />
          </button>
        </div>
        <Money v={balance} cls="hero-v" />
        <span className={`hero-chip ${outChange > 0 ? 'bad' : ''}`}>
          {outChange > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}gastos{' '}
          {outChange > 0 ? '+' : '−'}
          {Math.abs(Math.round(outChange * 100))}% vs mesmo período do mês passado
        </span>
        <div className="hero-row">
          <div>
            <span className="hero-ic in">
              <ArrowDownLeft size={14} />
            </span>
            <small>Entradas no mês</small>
            <Money v={inc} />
          </div>
          <div>
            <span className="hero-ic out">
              <ArrowUpRight size={14} />
            </span>
            <small>Saídas no mês</small>
            <Money v={out} />
          </div>
        </div>
      </section>
      <div className="quick">
        {(
          [
            ['Receita', <ArrowDownLeft size={20} />, () => nav.addTx('in')],
            ['Despesa', <ArrowUpRight size={20} />, () => nav.addTx('out')],
            ['Cartões', <CreditCard size={20} />, () => nav.go('cards')],
            ['Relatório', <FileText size={20} />, () => nav.go('export')],
          ] as const
        ).map(([l, ic, fn]) => (
          <button key={l} onClick={fn}>
            <span>{ic}</span>
            {l}
          </button>
        ))}
      </div>
      <section className="block">
        <div className="block-h">
          <b>
            <Sparkles size={15} /> Para você
          </b>
        </div>
        <div className="insights">
          <article className="ins">
            <span className="ins-ic g">
              <Wallet size={16} />
            </span>
            <div>
              <b>
                Você pode gastar <Money v={perDay} /> por dia
              </b>
              <small>
                até o fim do mês para fechar dentro do planejado ({daysLeft()} dias restantes).
              </small>
            </div>
          </article>
          {best && best.d < 0 && (
            <article className="ins">
              <span className="ins-ic l">
                <TrendingDown size={16} />
              </span>
              <div>
                <b>
                  {brl(-best.d)} a menos em {best.k}
                </b>
                <small>comparado ao mesmo período do mês passado.</small>
              </div>
            </article>
          )}
          <article className="ins">
            <span className="ins-ic p">
              <PieChart size={16} />
            </span>
            <div>
              <b>Sobra média de {brlShort(avgNet)} por mês</b>
              <small>
                nos últimos 5 meses.{' '}
                <button className="link" onClick={() => nav.go('analytics')}>
                  Ver fluxo de caixa
                </button>
              </small>
            </div>
          </article>
        </div>
      </section>
      {cards.length > 0 && (
        <section className="block">
          <div className="block-h">
            <b>Cartões</b>
            <button className="link" onClick={() => nav.go('cards')}>
              Ver todos
            </button>
          </div>
          <div className="mini-cards">
            {cards.map(c => {
              const inv = cardInvoice(c.id);
              return (
                <button
                  key={c.id}
                  className="mini-card"
                  style={{ background: `linear-gradient(135deg, ${c.color[0]}, ${c.color[1]})` }}
                  onClick={() => nav.go('cards')}
                >
                  <small>
                    {c.name} •• {c.last4}
                  </small>
                  <span>Fatura atual</span>
                  <Money v={inv.total} cls="mc-v" />
                  <Bar v={inv.used / c.limit} color="#D7F05B" />
                  <small>
                    Vence{' '}
                    {parse(inv.due)
                      .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                      .replace('.', '')}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      )}
      <section className="block">
        <div className="block-h">
          <b>Últimas movimentações</b>
          <button className="link" onClick={() => nav.go('tx')}>
            Extrato
          </button>
        </div>
        <div className="list">
          {recent.map(t => (
            <TxRow key={t.id} t={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
