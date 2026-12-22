import { useState, useMemo } from 'react';
import { FileText, Download } from 'lucide-react';
import { Header } from '../components/Header';
import { Money } from '../components/Money';
import { Seg } from '../components/Seg';
import { monthKey, addMonths, monthLabel, brl } from '../data';
import { useApp } from '../store';
import { type Nav } from '../types';

export function ExportScreen({ nav }: { nav: Nav }) {
  const { tx, now, toast, s } = useApp();
  const [period, setPeriod] = useState<'1' | '3' | '6'>('1');
  const [fmt, setFmt] = useState<'csv' | 'resumo'>('csv');
  const from = monthKey(addMonths(now, -(Number(period) - 1)));
  const list = tx
    .filter(t => monthKey(t.date) >= from && t.date <= now)
    .sort((a, b) => a.date.localeCompare(b.date));
  const inc = list.filter(t => t.type === 'in').reduce((v, t) => v + t.amount, 0),
    out = list.filter(t => t.type === 'out').reduce((v, t) => v + t.amount, 0);
  const cats = Object.entries(
    list
      .filter(t => t.type === 'out')
      .reduce<Record<string, number>>((m, t) => ((m[t.cat] = (m[t.cat] ?? 0) + t.amount), m), {}),
  ).sort((a, b) => b[1] - a[1]);
  const csv = useMemo(
    () =>
      [
        'data;tipo;categoria;descricao;valor',
        ...list.map(
          t =>
            `${t.date};${t.type === 'in' ? 'receita' : 'despesa'};${t.cat};${t.desc}${t.inst ? ` (${t.inst.i}/${t.inst.n})` : ''};${(t.type === 'in' ? t.amount : -t.amount).toFixed(2).replace('.', ',')}`,
        ),
      ].join('\n'),
    [list],
  );
  const resumo = `Relatório Rumo — ${s.profile === 'pessoal' ? 'Pessoal' : 'Minha empresa'}\nPeríodo: ${monthLabel(from, true)} a ${monthLabel(monthKey(now), true)}\n\nEntradas: ${brl(inc)}\nSaídas: ${brl(out)}\nResultado: ${brl(inc - out)}\n\nMaiores gastos:\n${cats
    .slice(0, 5)
    .map(([c, v]) => `• ${c}: ${brl(v)}`)
    .join('\n')}`;
  const content = fmt === 'csv' ? csv : resumo;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast({ text: 'Copiado para a área de transferência', tone: 'ok' });
    } catch {
      toast({ text: 'Não foi possível copiar aqui', tone: 'warn' });
    }
  };
  const download = () => {
    try {
      const blob = new Blob([content], { type: fmt === 'csv' ? 'text/csv' : 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `rumo-relatorio.${fmt === 'csv' ? 'csv' : 'txt'}`;
      a.click();
      toast({ text: 'Download iniciado', tone: 'ok' });
    } catch {
      toast({ text: 'Download bloqueado neste ambiente — use Copiar', tone: 'warn' });
    }
  };
  return (
    <div className="screen">
      <Header title="Exportar relatório" nav={nav} />
      <section className="card form-card">
        <span className="lab">Período</span>
        <Seg
          value={period}
          onChange={setPeriod}
          options={[
            { id: '1', label: 'Este mês' },
            { id: '3', label: '3 meses' },
            { id: '6', label: '6 meses' },
          ]}
        />
        <span className="lab">Formato</span>
        <div className="fmt">
          {(
            [
              ['csv', 'Planilha (CSV)', 'Abre no Excel e Google Sheets'],
              ['resumo', 'Resumo em texto', 'Para mandar no WhatsApp ou e-mail'],
            ] as const
          ).map(([k, t, d]) => (
            <button key={k} className={fmt === k ? 'on' : ''} onClick={() => setFmt(k)}>
              <FileText size={18} />
              <span>
                <b>{t}</b>
                <small>{d}</small>
              </span>
              <i />
            </button>
          ))}
        </div>
      </section>
      <section className="card">
        <div className="block-h">
          <b>Prévia</b>
          <small className="muted">{list.length} lançamentos</small>
        </div>
        <div className="sum3 flat">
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
            <Money v={inc - out} sign />
          </div>
        </div>
        <pre className="preview">
          {content.split('\n').slice(0, 9).join('\n')}
          {content.split('\n').length > 9 ? '\n…' : ''}
        </pre>
      </section>
      <div className="export-actions">
        <button className="btn ghost" onClick={copy}>
          Copiar
        </button>
        <button className="btn primary" onClick={download}>
          <Download size={16} />
          Baixar
        </button>
      </div>
    </div>
  );
}
