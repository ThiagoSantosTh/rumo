import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { Bar } from '../components/Bar';
import { CatIcon } from '../components/CatIcon';
import { Header } from '../components/Header';
import { Money } from '../components/Money';
import { brl, parse } from '../data';
import { useApp } from '../store';
import { type Nav } from '../types';

export function Cards({ nav }: { nav: Nav }) {
  const { cards, accounts, cardInvoice, accBalance } = useApp();
  const [i, setI] = useState(0);
  const c = cards[i];
  const inv = c ? cardInvoice(c.id) : null;
  return (
    <div className="screen">
      <Header title="Contas e cartões" nav={nav} />
      {c && inv && (
        <>
          <div
            className="cards-row"
            onScroll={e => {
              const el = e.currentTarget;
              setI(Math.round(el.scrollLeft / (el.clientWidth * 0.84)));
            }}
          >
            {cards.map(cc => (
              <div
                key={cc.id}
                className="bigcard"
                style={{ background: `linear-gradient(135deg, ${cc.color[0]}, ${cc.color[1]})` }}
              >
                <div className="bc-top">
                  <b>{cc.name}</b>
                  <span className="chip-ic" />
                </div>
                <span className="bc-num">•••• •••• •••• {cc.last4}</span>
                <div className="bc-bot">
                  <div>
                    <small>Limite</small>
                    <b>{brl(cc.limit)}</b>
                  </div>
                  <div>
                    <small>Fecha dia</small>
                    <b>{cc.closeDay}</b>
                  </div>
                  <div>
                    <small>Vence dia</small>
                    <b>{cc.dueDay}</b>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="dots">
            {cards.map((_, k) => (
              <i key={k} className={k === i ? 'on' : ''} />
            ))}
          </div>
          <section className="card">
            <div className="inv-h">
              <div>
                <small>Fatura atual</small>
                <Money v={inv.total} cls="inv-v" />
              </div>
              <span className="due-pill">
                Vence{' '}
                {parse(inv.due)
                  .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                  .replace('.', '')}
              </span>
            </div>
            <div className="lim">
              <div className="lim-t">
                <span>Limite usado</span>
                <b>
                  {brl(inv.used)} <small>de {brl(c.limit)}</small>
                </b>
              </div>
              <Bar v={inv.used / c.limit} color="var(--primary)" over={inv.used / c.limit > 0.9} />
              <small className="muted">
                Disponível: {brl(c.limit - inv.used)} · inclui parcelas futuras
              </small>
            </div>
            <div className="list compact">
              {inv.items.slice(0, 6).map(t => (
                <div key={t.id} className="txrow">
                  <CatIcon cat={t.cat} size={34} />
                  <div className="tx-m">
                    <b>
                      {t.desc}
                      {t.inst && (
                        <em>
                          {' '}
                          {t.inst.i}/{t.inst.n}
                        </em>
                      )}
                    </b>
                    <small>
                      {parse(t.date)
                        .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                        .replace('.', '')}
                    </small>
                  </div>
                  <Money v={-t.amount} />
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <section className="block">
        <div className="block-h">
          <b>Contas</b>
        </div>
        <div className="list">
          {accounts.map(a => (
            <div key={a.id} className="acc">
              <span className="acc-ic" style={{ background: a.color }}>
                <Wallet size={17} />
              </span>
              <div className="tx-m">
                <b>{a.name}</b>
                <small>
                  {
                    {
                      corrente: 'Conta corrente',
                      poupanca: 'Poupança',
                      carteira: 'Dinheiro',
                      pj: 'Conta empresarial',
                    }[a.kind]
                  }
                </small>
              </div>
              <Money v={accBalance(a.id)} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
