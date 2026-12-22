import { useState } from 'react';
import { Ring } from '../components/Ring';
import { Sheet } from '../components/Sheet';
import { addMonths, brl, parse, type Goal } from '../data';
import { monthsBetween } from '../lib/dates';
import { useApp } from '../store';

export function GoalSheet({
  g,
  onClose,
  onAdd,
}: {
  g: Goal;
  onClose: () => void;
  onAdd: (v: number) => void;
}) {
  const { now } = useApp();
  const m = monthsBetween(now, g.deadline);
  const rest = Math.max(0, g.target - g.saved);
  const [monthly, setMonthly] = useState(Math.ceil(rest / m / 10) * 10 || 100);
  const [amount, setAmount] = useState('');
  const months = monthly > 0 ? Math.ceil(rest / monthly) : Infinity;
  const reach = isFinite(months) ? addMonths(now, months) : null;
  const late = reach ? reach > g.deadline : true;
  return (
    <Sheet title={`${g.emoji} ${g.name}`} onClose={onClose}>
      <div className="goal-top">
        <Ring v={g.saved / g.target} size={92} stroke={9} color={g.color}>
          <b>{Math.round((g.saved / g.target) * 100)}%</b>
        </Ring>
        <div>
          <small>Guardado</small>
          <b className="gs-v">{brl(g.saved)}</b>
          <small>
            Faltam {brl(rest)} · prazo{' '}
            {parse(g.deadline).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
          </small>
        </div>
      </div>
      <div className="sim card-flat">
        <b>Simulador de aporte</b>
        <div className="sim-row">
          <span>Guardar por mês</span>
          <b>{brl(monthly)}</b>
        </div>
        <input
          type="range"
          className="range"
          min={50}
          max={Math.max(500, Math.ceil(rest / 2 / 50) * 50)}
          step={50}
          value={monthly}
          onChange={e => setMonthly(Number(e.target.value))}
          aria-label="Aporte mensal"
        />
        <p className={late ? 'neg' : 'pos'}>
          {rest === 0
            ? 'Meta já atingida.'
            : `Você chega lá em ${months} ${months === 1 ? 'mês' : 'meses'} (${reach ? parse(reach).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '') : '—'}) ${late ? '— depois do prazo' : '— dentro do prazo ✓'}`}
        </p>
        <small className="muted">Para cumprir o prazo: {brl(rest / m)}/mês.</small>
      </div>
      <form
        className="contrib"
        onSubmit={e => {
          e.preventDefault();
          const v = parseFloat(amount.replace(',', '.'));
          if (v > 0) {
            onAdd(v);
            setAmount('');
          }
        }}
      >
        <label>
          <span>R$</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={e => setAmount(e.target.value.replace(/[^\d,]/g, ''))}
            aria-label="Valor do aporte"
          />
        </label>
        <button className="btn primary" disabled={!(parseFloat(amount.replace(',', '.')) > 0)}>
          Guardar
        </button>
      </form>
    </Sheet>
  );
}
