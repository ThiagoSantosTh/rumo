import { useState } from 'react';
import { Download } from 'lucide-react';
import { Header } from '../components/Header';
import { Money } from '../components/Money';
import { brl, monthLabel, CATS, brlShort } from '../data';
import { useApp } from '../store';
import { type Nav } from '../types';

export function Analytics({ nav }: { nav: Nav }) {
  const { flow, monthTx, mk, sum } = useApp();
  const [sel, setSel] = useState(flow.length - 1);
  const max = Math.max(...flow.map(f => Math.max(f.inc, f.out)), 1);
  let acc = 0;
  const cum = flow.map(f => (acc += f.inc - f.out));
  const minC = Math.min(0, ...cum),
    maxC = Math.max(...cum, 1);
  const cur = monthTx(flow[sel].key);
  const out = sum(cur, 'out');
  const byCat = Object.entries(
    cur
      .filter(t => t.type === 'out')
      .reduce<Record<string, number>>((m, t) => ((m[t.cat] = (m[t.cat] ?? 0) + t.amount), m), {}),
  ).sort((a, b) => b[1] - a[1]);
  let off = 0;
  const R = 54,
    CIRC = 2 * Math.PI * R;
  const avgOut = flow.slice(0, 5).reduce((v, f) => v + f.out, 0) / 5;
  const W = 320,
    H = 170,
    bw = 16;
  return (
    <div className="screen">
      <Header title="Fluxo de caixa" nav={nav} />
      <section className="card chart-card">
        <div className="cc-h">
          <div>
            <small>Resultado em 6 meses</small>
            <b className={acc >= 0 ? 'pos' : 'neg'}>{brl(acc, true)}</b>
          </div>
          <div className="legend">
            <span>
              <i className="in" />
              Entradas
            </span>
            <span>
              <i className="out" />
              Saídas
            </span>
            <span>
              <i className="line" />
              Acumulado
            </span>
          </div>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H + 24}`}
          className="flow"
          role="img"
          aria-label="Gráfico de entradas e saídas por mês"
        >
          {[0.25, 0.5, 0.75, 1].map(g => (
            <line key={g} x1="0" x2={W} y1={H - g * H} y2={H - g * H} className="grid" />
          ))}
          {flow.map((f, i) => {
            const x = i * (W / 6) + W / 12;
            return (
              <g key={f.key} onClick={() => setSel(i)} className={`fgrp ${sel === i ? 'on' : ''}`}>
                <rect x={x - 22} y="0" width="44" height={H + 22} className="hit" rx="10" />
                <rect
                  x={x - bw - 1}
                  y={H - (f.inc / max) * H}
                  width={bw}
                  height={(f.inc / max) * H}
                  rx="5"
                  className="b-in"
                />
                <rect
                  x={x + 1}
                  y={H - (f.out / max) * H}
                  width={bw}
                  height={(f.out / max) * H}
                  rx="5"
                  className="b-out"
                />
                <text x={x} y={H + 18} textAnchor="middle" className="lbl">
                  {monthLabel(f.key)}
                </text>
              </g>
            );
          })}
          <polyline
            className="cum"
            fill="none"
            points={cum
              .map(
                (c, i) =>
                  `${i * (W / 6) + W / 12},${H - ((c - minC) / (maxC - minC)) * (H - 10) - 5}`,
              )
              .join(' ')}
          />
          {cum.map((c, i) => (
            <circle
              key={i}
              cx={i * (W / 6) + W / 12}
              cy={H - ((c - minC) / (maxC - minC)) * (H - 10) - 5}
              r={sel === i ? 4.5 : 3}
              className="cum-dot"
            />
          ))}
        </svg>
        <div className="sel-sum">
          <div>
            <small>{monthLabel(flow[sel].key, true)}</small>
          </div>
          <div className="sum3 flat">
            <div>
              <small>Entradas</small>
              <Money v={flow[sel].inc} cls="pos" />
            </div>
            <div>
              <small>Saídas</small>
              <Money v={flow[sel].out} cls="neg" />
            </div>
            <div>
              <small>Sobra</small>
              <Money v={flow[sel].inc - flow[sel].out} sign />
            </div>
          </div>
        </div>
      </section>
      <section className="card">
        <div className="block-h">
          <b>Para onde foi o dinheiro</b>
          <small className="muted">{monthLabel(flow[sel].key, true)}</small>
        </div>
        <div className="donut-row">
          <svg width="140" height="140" viewBox="0 0 140 140" className="donut">
            <circle cx="70" cy="70" r={R} className="ring-bg" strokeWidth="16" fill="none" />
            {byCat.map(([c, v]) => {
              const len = (v / out) * CIRC;
              const el = (
                <circle
                  key={c}
                  cx="70"
                  cy="70"
                  r={R}
                  fill="none"
                  stroke={CATS[c]?.color}
                  strokeWidth="16"
                  strokeDasharray={`${Math.max(0, len - 2)} ${CIRC}`}
                  strokeDashoffset={-off}
                  transform="rotate(-90 70 70)"
                />
              );
              off += len;
              return el;
            })}
            <text x="70" y="66" textAnchor="middle" className="d-small">
              gastos
            </text>
            <text x="70" y="84" textAnchor="middle" className="d-big">
              {brlShort(out)}
            </text>
          </svg>
          <ul className="cat-legend">
            {byCat.slice(0, 6).map(([c, v]) => (
              <li key={c}>
                <i style={{ background: CATS[c]?.color }} />
                <span>{c}</span>
                <b>{Math.round((v / out) * 100)}%</b>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="card stats3">
        <div>
          <small>Média de gastos</small>
          <b>{brlShort(avgOut)}</b>
          <small>por mês</small>
        </div>
        <div>
          <small>Maior categoria</small>
          <b>{byCat[0]?.[0] ?? '—'}</b>
          <small>{byCat[0] ? brl(byCat[0][1]) : ''}</small>
        </div>
        <div>
          <small>Taxa de poupança</small>
          <b>
            {flow[sel].inc
              ? Math.round(((flow[sel].inc - flow[sel].out) / flow[sel].inc) * 100)
              : 0}
            %
          </b>
          <small>da renda</small>
        </div>
      </section>
      <button className="btn ghost full" onClick={() => nav.go('export')}>
        <Download size={16} />
        Exportar relatório
      </button>
      {mk && null}
    </div>
  );
}
